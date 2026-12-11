"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import type { ReactNode } from "react";

import {
  THEME_STORAGE_KEY,
  applyThemeToDocument,
  readThemePreference,
  resolveTheme,
  writeThemePreference,
} from "@/lib/theme/theme";
import type { ResolvedTheme, ThemeMode } from "@/lib/theme/theme";

type ThemeContextValue = {
  theme: ThemeMode;
  resolvedTheme: ResolvedTheme;
  setTheme: (mode: ThemeMode) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

const listeners = new Set<() => void>();

function notifyThemeListeners(): void {
  for (const listener of listeners) {
    listener();
  }
}

function subscribeTheme(listener: () => void): () => void {
  listeners.add(listener);

  if (typeof window === "undefined") {
    return () => {
      listeners.delete(listener);
    };
  }

  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

  function handleMediaChange() {
    if (readThemePreference() === "system") {
      applyThemeToDocument("system");
      notifyThemeListeners();
    }
  }

  function handleStorageChange(event: StorageEvent) {
    if (event.key === THEME_STORAGE_KEY || event.key === null) {
      applyThemeToDocument(readThemePreference());
      notifyThemeListeners();
    }
  }

  mediaQuery.addEventListener("change", handleMediaChange);
  window.addEventListener("storage", handleStorageChange);

  return () => {
    listeners.delete(listener);
    mediaQuery.removeEventListener("change", handleMediaChange);
    window.removeEventListener("storage", handleStorageChange);
  };
}

function getClientThemeSnapshot(): string {
  const mode = readThemePreference();
  const resolved = resolveTheme(mode);
  return `${mode}:${resolved}`;
}

function getServerThemeSnapshot(): string {
  return "system:light";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(
    subscribeTheme,
    getClientThemeSnapshot,
    getServerThemeSnapshot,
  );

  const [rawMode, rawResolved] = snapshot.split(":");
  const theme: ThemeMode =
    rawMode === "light" || rawMode === "dark" || rawMode === "system" ? rawMode : "system";
  const resolvedTheme: ResolvedTheme = rawResolved === "dark" ? "dark" : "light";

  // Re-apply on commit (also restores .dark after React Strict Mode dev remounts).
  useLayoutEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  const setTheme = useCallback((mode: ThemeMode) => {
    writeThemePreference(mode);
    applyThemeToDocument(mode);
    notifyThemeListeners();
  }, []);

  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme }),
    [theme, resolvedTheme, setTheme],
  );

  return <ThemeContext value={value}>{children}</ThemeContext>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return ctx;
}
