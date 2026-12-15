import { getSupabaseClient } from "@/lib/supabase";

export async function postAiJson<T>(
  path: string,
  body: unknown,
  validate: (data: unknown) => T | null,
): Promise<T> {
  const supabase = getSupabaseClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const token = session?.access_token;
  if (!token) {
    throw new Error("Couldn't generate this. Try again.");
  }

  const response = await fetch(path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error("Couldn't generate this. Try again.");
  }

  const data: unknown = await response.json();
  const validated = validate(data);
  if (validated === null) {
    throw new Error("Couldn't generate this. Try again.");
  }

  return validated;
}
