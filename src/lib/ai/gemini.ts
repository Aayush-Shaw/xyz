import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";

import { getUserByEmail } from "@/data/users";
import type { Database } from "@/lib/supabase";
import type { Review, Role, Score, User } from "@/types";

const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
const GEMINI_TIMEOUT_MS = 15_000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;

// In-memory rate limit resets on serverless cold starts and is per instance.
const rateLimitBuckets = new Map<string, { count: number; resetAt: number }>();

export type AiAuthContext = {
  authUserId: string;
  appUser: User;
  role: Role;
  supabase: SupabaseClient<Database>;
};

export type ReviewSnippet = {
  month: string;
  outputQuality: Score;
  attendance: Score;
  teamwork: Score;
  comment: string;
};

class GeminiApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "GeminiApiError";
    this.status = status;
  }
}

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

export function isNonEmptyString(value: unknown, maxLen: number): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.trim().length <= maxLen;
}

export function isScoreNumber(value: unknown): value is Score {
  return value === 1 || value === 2 || value === 3 || value === 4 || value === 5;
}

function enforceUserRateLimit(userId: string): void {
  const now = Date.now();
  if (rateLimitBuckets.size > 500) {
    for (const [key, bucket] of rateLimitBuckets) {
      if (bucket.resetAt <= now) {
        rateLimitBuckets.delete(key);
      }
    }
  }

  const existing = rateLimitBuckets.get(userId);
  if (!existing || existing.resetAt <= now) {
    rateLimitBuckets.set(userId, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return;
  }

  if (existing.count >= RATE_LIMIT_MAX_REQUESTS) {
    throw new GeminiApiError(
      429,
      "Too many AI requests. Please wait a minute and try again.",
    );
  }

  existing.count += 1;
}

export async function requireAiAuth(
  request: Request,
  options?: { requiredRole?: Role },
): Promise<AiAuthContext> {
  const authHeader = request.headers.get("authorization") ?? "";
  const match = /^Bearer\s+(\S+)$/i.exec(authHeader.trim());
  const token = match?.[1];

  if (!token) {
    throw new GeminiApiError(401, "Authentication required.");
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !key) {
    throw new GeminiApiError(500, "AI service is not configured.");
  }

  const supabase = createClient<Database>(url, key, {
    global: {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user || !data.user.email) {
    throw new GeminiApiError(401, "Invalid or expired session.");
  }

  const appUser = getUserByEmail(data.user.email);
  const metaRole = data.user.app_metadata?.role;
  const role: Role | null =
    metaRole === "manager" || metaRole === "employee"
      ? metaRole
      : (appUser?.role ?? null);
  const metaUserId = data.user.app_metadata?.user_id;

  if (
    !appUser ||
    !role ||
    (metaRole !== undefined && metaRole !== appUser.role) ||
    (typeof metaUserId === "number" && metaUserId !== appUser.id)
  ) {
    throw new GeminiApiError(403, "Forbidden.");
  }

  if (options?.requiredRole && role !== options.requiredRole) {
    throw new GeminiApiError(403, "Forbidden.");
  }

  enforceUserRateLimit(data.user.id);

  return {
    authUserId: data.user.id,
    appUser,
    role,
    supabase,
  };
}

export function forbiddenError(): Response {
  return Response.json({ error: "Forbidden." }, { status: 403 });
}

export async function fetchOwnRecentReviews(auth: AiAuthContext): Promise<Review[]> {
  const { data, error } = await auth.supabase
    .from("reviews")
    .select("*")
    .eq("employee_id", auth.appUser.id)
    .order("review_month", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(3);

  if (error) {
    throw new GeminiApiError(502, "Couldn't generate this. Try again.");
  }

  return data.map((row) => {
    if (
      !isScoreNumber(row.output_quality) ||
      !isScoreNumber(row.attendance) ||
      !isScoreNumber(row.teamwork)
    ) {
      throw new GeminiApiError(502, "Couldn't generate this. Try again.");
    }
    return {
      id: row.id,
      employeeId: row.employee_id,
      managerId: row.manager_id,
      reviewMonth: row.review_month,
      outputQuality: row.output_quality,
      attendance: row.attendance,
      teamwork: row.teamwork,
      comment: row.comment,
      createdAt: row.created_at,
    };
  });
}

export function parseReviewSnippets(
  raw: unknown,
  minCount: number,
  maxCount: number,
): ReviewSnippet[] | null {
  if (!Array.isArray(raw) || raw.length < minCount || raw.length > maxCount) {
    return null;
  }

  const snippets: ReviewSnippet[] = [];
  for (const item of raw) {
    if (!isPlainObject(item)) {
      return null;
    }
    if (
      !isNonEmptyString(item.month, 40) ||
      !isScoreNumber(item.outputQuality) ||
      !isScoreNumber(item.attendance) ||
      !isScoreNumber(item.teamwork) ||
      typeof item.comment !== "string" ||
      item.comment.trim().length === 0 ||
      item.comment.length > 1000
    ) {
      return null;
    }
    snippets.push({
      month: item.month.trim(),
      outputQuality: item.outputQuality,
      attendance: item.attendance,
      teamwork: item.teamwork,
      comment: item.comment.trim(),
    });
  }

  return snippets;
}

export async function readJsonBody(
  request: Request,
  maxBytes: number = 16_384,
): Promise<unknown> {
  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader !== null) {
    const declaredLength = Number(contentLengthHeader);
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
      throw new GeminiApiError(413, "Request payload is too large.");
    }
  }

  const rawText = await request.text();
  if (Buffer.byteLength(rawText, "utf8") > maxBytes) {
    throw new GeminiApiError(413, "Request payload is too large.");
  }

  try {
    return JSON.parse(rawText) as unknown;
  } catch {
    throw new GeminiApiError(400, "Invalid JSON body.");
  }
}

function extractCandidateText(payload: unknown): string | null {
  if (!isPlainObject(payload) || !("candidates" in payload)) {
    return null;
  }
  const { candidates } = payload;
  if (!Array.isArray(candidates) || candidates.length === 0) {
    return null;
  }
  const first: unknown = candidates[0];
  if (!isPlainObject(first) || !("content" in first)) {
    return null;
  }
  const { content } = first;
  if (!isPlainObject(content) || !("parts" in content)) {
    return null;
  }
  const { parts } = content;
  if (!Array.isArray(parts) || parts.length === 0) {
    return null;
  }
  for (let i = parts.length - 1; i >= 0; i -= 1) {
    const part: unknown = parts[i];
    if (
      isPlainObject(part) &&
      !("thought" in part && part.thought === true) &&
      "text" in part &&
      typeof part.text === "string"
    ) {
      return part.text;
    }
  }
  return null;
}

async function callGemini(
  endpoint: string,
  apiKey: string,
  body: string,
): Promise<Response> {
  try {
    return await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body,
      signal: AbortSignal.timeout(GEMINI_TIMEOUT_MS),
    });
  } catch {
    throw new GeminiApiError(502, "Couldn't generate this. Try again.");
  }
}

export async function generateGeminiJson<T>(options: {
  systemInstruction?: string;
  prompt: string;
  schema: Record<string, unknown>;
  validate: (data: unknown) => T | null;
}): Promise<T> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new GeminiApiError(500, "AI service is not configured.");
  }

  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const payloadBody: Record<string, unknown> = {
    contents: [
      {
        parts: [{ text: options.prompt }],
      },
    ],
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: options.schema,
      temperature: 0.3,
    },
  };

  if (options.systemInstruction) {
    payloadBody.systemInstruction = {
      parts: [{ text: options.systemInstruction }],
    };
  }

  const requestBody = JSON.stringify(payloadBody);

  let response = await callGemini(endpoint, apiKey, requestBody);
  if (response.status === 503) {
    await new Promise<void>((resolve) => setTimeout(resolve, 600));
    response = await callGemini(endpoint, apiKey, requestBody);
  }

  if (!response.ok) {
    if (response.status === 429) {
      throw new GeminiApiError(429, "Rate limit reached. Try again shortly.");
    }
    throw new GeminiApiError(502, "Couldn't generate this. Try again.");
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new GeminiApiError(502, "Couldn't generate this. Try again.");
  }

  const rawText = extractCandidateText(payload);
  if (!rawText) {
    throw new GeminiApiError(502, "Couldn't generate this. Try again.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new GeminiApiError(502, "Couldn't generate this. Try again.");
  }

  const validated = options.validate(parsed);
  if (validated === null) {
    throw new GeminiApiError(502, "Couldn't generate this. Try again.");
  }

  return validated;
}

export function errorResponse(err: unknown): Response {
  if (err instanceof GeminiApiError) {
    return Response.json({ error: err.message }, { status: err.status });
  }
  return Response.json(
    { error: "Couldn't generate this. Try again." },
    { status: 500 },
  );
}
