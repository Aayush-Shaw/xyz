import { randomBytes } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";

import { getUserEmail, users } from "@/data/users";
import type { Database } from "@/lib/supabase";
import type { User } from "@/types";

function loadLocalEnv(): void {
  const envPath = resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) {
    return;
  }

  const contents = readFileSync(envPath, "utf8");
  for (const rawLine of contents.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) {
      continue;
    }

    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) {
      continue;
    }

    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

function resolveProvisionPassword(user: User): {
  password: string;
  source: "env" | "random";
} {
  const userEnvKey = `SEED_PASSWORD_${user.username.toUpperCase()}`;
  const roleEnvKey =
    user.role === "manager" ? "DEMO_MANAGER_PASSWORD" : "DEMO_EMPLOYEE_PASSWORD";
  const fromEnv =
    process.env[userEnvKey]?.trim() || process.env[roleEnvKey]?.trim();

  if (fromEnv) {
    return { password: fromEnv, source: "env" };
  }

  return { password: randomBytes(16).toString("base64url"), source: "random" };
}

async function listExistingEmails(
  supabase: SupabaseClient<Database>,
): Promise<Set<string>> {
  const existing = new Set<string>();
  let page = 1;
  const perPage = 1000;

  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage,
    });

    if (error) {
      throw new Error(`Failed to list existing auth users: ${error.message}`);
    }

    for (const authUser of data.users) {
      if (authUser.email) {
        existing.add(authUser.email.toLowerCase());
      }
    }

    if (data.users.length < perPage) {
      break;
    }
    page += 1;
  }

  return existing;
}

async function main(): Promise<void> {
  loadLocalEnv();

  const supabaseUrl =
    process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl) {
    process.stderr.write(
      "Missing SUPABASE_URL or NEXT_PUBLIC_SUPABASE_URL in environment or .env.local.\n",
    );
    process.exitCode = 1;
    return;
  }

  if (!serviceRoleKey) {
    process.stderr.write(
      "Missing SUPABASE_SERVICE_ROLE_KEY in environment or .env.local.\n",
    );
    process.exitCode = 1;
    return;
  }

  const supabase = createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  const existingEmails = await listExistingEmails(supabase);

  let created = 0;
  let skipped = 0;
  let failed = 0;

  for (const user of users) {
    const email = getUserEmail(user.username);

    if (existingEmails.has(email)) {
      skipped += 1;
      process.stdout.write(`Skipped (already exists): ${email}\n`);
      continue;
    }

    const { password, source } = resolveProvisionPassword(user);

    const { error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      app_metadata: {
        user_id: user.id,
        role: user.role,
        username: user.username,
      },
      user_metadata: {
        name: user.name,
      },
    });

    if (error) {
      failed += 1;
      process.stderr.write(`Failed to create ${email}: ${error.message}\n`);
      continue;
    }

    created += 1;
    process.stdout.write(
      `Created: ${email} (${user.role}, password from ${source})\n`,
    );
  }

  process.stdout.write(
    `Done: ${created} created, ${skipped} skipped, ${failed} failed.\n`,
  );

  if (failed > 0) {
    process.exitCode = 1;
  }
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : "Unexpected error.";
  process.stderr.write(`Script failed: ${message}\n`);
  process.exitCode = 1;
});
