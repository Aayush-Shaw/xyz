"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";

import type { User as SupabaseAuthUser } from "@supabase/supabase-js";

import { getUserByEmail } from "@/data/users";
import { clearCachedAi } from "@/hooks/useCachedAi";
import { getSupabaseClient } from "@/lib/supabase";
import type { Role, User } from "@/types";

type LoginResult = {
  user: User | null;
  error: string | null;
};

type AuthContextValue = {
  user: User | null;
  isReady: boolean;
  login: (email: string, password: string) => Promise<LoginResult>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function resolveAppUser(authUser: SupabaseAuthUser | null | undefined): User | null {
  if (!authUser?.email) {
    return null;
  }
  return getUserByEmail(authUser.email) ?? null;
}

function formatAuthError(message: string): string {
  if (message.toLowerCase().includes("invalid login credentials")) {
    return "Incorrect email or password. Check your details or pick a demo account below.";
  }
  return message || "Couldn't sign in. Try again.";
}

export function dashboardPathForRole(role: Role): string {
  return role === "manager" ? "/manager" : "/employee";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let isMounted = true;
    let unsubscribe: (() => void) | null = null;

    async function initAuth() {
      try {
        const supabase = getSupabaseClient();

        const {
          data: { subscription },
        } = supabase.auth.onAuthStateChange((event, session) => {
          if (!isMounted) {
            return;
          }
          if (event === "SIGNED_OUT" || !session?.user) {
            clearCachedAi();
          }
          setUser(resolveAppUser(session?.user));
          setIsReady(true);
        });
        unsubscribe = () => subscription.unsubscribe();

        const { data, error } = await supabase.auth.getSession();
        if (!isMounted) {
          return;
        }
        if (error) {
          setUser(null);
        } else {
          setUser(resolveAppUser(data.session?.user));
        }
        setIsReady(true);
      } catch {
        if (!isMounted) {
          return;
        }
        setUser(null);
        setIsReady(true);
      }
    }

    void initAuth();

    return () => {
      isMounted = false;
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<LoginResult> => {
      try {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });

        if (error) {
          return {
            user: null,
            error: formatAuthError(error.message),
          };
        }

        const matchedUser = resolveAppUser(data.user);
        if (!matchedUser) {
          await supabase.auth.signOut({ scope: "local" });
          setUser(null);
          return {
            user: null,
            error: "No employee profile found for this email.",
          };
        }

        setUser(matchedUser);
        return { user: matchedUser, error: null };
      } catch {
        return { user: null, error: "Couldn't sign in. Try again." };
      }
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase.auth.signOut();
      if (error) {
        await supabase.auth.signOut({ scope: "local" });
      }
    } catch {
      // Clear local user state even if network sign-out fails.
    }
    clearCachedAi();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, isReady, login, logout }),
    [user, isReady, login, logout],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
