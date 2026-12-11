const SESSION_KEY = "xyz-tech-session";

export type SessionData = {
  userId: number;
};

export function readSession(): SessionData | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "userId" in parsed &&
      typeof parsed.userId === "number" &&
      Number.isInteger(parsed.userId)
    ) {
      return { userId: parsed.userId };
    }
  } catch {
    return null;
  }

  return null;
}

export function writeSession(userId: number): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    const payload: SessionData = { userId };
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors so login can proceed in memory if storage is blocked.
  }
}

export function clearSession(): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage errors on sign-out.
  }
}
