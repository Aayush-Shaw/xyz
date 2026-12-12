"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";

import { Users } from "lucide-react";

import { ThemeSwitch } from "@/components/layout/ThemeSwitch";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { users } from "@/data/users";
import { dashboardPathForRole, useAuth } from "@/lib/auth/AuthProvider";

const demoUsernames = new Set(["ravi", "priya", "sneha", "rohan"]);
const demoAccounts = users.filter((u) => demoUsernames.has(u.username));

export default function LoginPage() {
  const { user, isReady, login } = useAuth();
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isReady && user) {
      router.replace(dashboardPathForRole(user.role));
    }
  }, [isReady, user, router]);

  if (!isReady || user) {
    return (
      <main
        aria-busy="true"
        className="flex min-h-dvh items-center justify-center px-4"
      >
        <div className="w-full max-w-sm space-y-4">
          <Skeleton className="mx-auto h-10 w-10 rounded-lg" />
          <Skeleton className="mx-auto h-6 w-32" />
          <Skeleton className="h-72 w-full rounded-lg" />
        </div>
      </main>
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!username.trim() || !password) {
      setError("Enter both username and password.");
      return;
    }

    const signedIn = login(username, password);
    if (!signedIn) {
      setError("Incorrect username or password. Check your details or pick a demo account below.");
      return;
    }

    router.replace(dashboardPathForRole(signedIn.role));
  }

  function handleSelectDemo(demoUsername: string, demoPassword: string) {
    setUsername(demoUsername);
    setPassword(demoPassword);
    setError(null);
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[1600px] flex-col px-4 py-4 md:px-6 md:py-6">
      <div className="flex justify-end">
        <ThemeSwitch />
      </div>
      <div className="flex flex-1 items-center justify-center py-4">
        <div className="w-full max-w-sm animate-fade-in">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex size-10 items-center justify-center rounded-lg border border-brand/40 bg-brand-strong">
            <Users className="size-5 text-brand-fg" aria-hidden="true" />
          </div>
          <h1 className="font-heading text-xl font-semibold tracking-tight text-fg">
            XYZ Tech
          </h1>
          <p className="mt-1 text-sm text-muted">Monthly check-ins</p>
        </div>

        <Card className="p-5">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Input
              label="Username"
              name="username"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              placeholder="ravi"
              value={username}
              onChange={(event) => {
                setUsername(event.target.value);
                if (error) {
                  setError(null);
                }
              }}
            />

            <Input
              label="Password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                if (error) {
                  setError(null);
                }
              }}
            />

            {error ? (
              <p
                role="alert"
                className="rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger"
              >
                {error}
              </p>
            ) : null}

            <Button type="submit" className="w-full">
              Log in
            </Button>
          </form>

          <div className="mt-5 border-t border-line pt-4">
            <p className="mb-2.5 text-sm text-muted">Demo accounts</p>
            <div className="grid grid-cols-2 gap-2">
              {demoAccounts.map((account) => (
                <button
                  key={account.id}
                  type="button"
                  onClick={() => handleSelectDemo(account.username, account.password)}
                  className="flex min-h-11 flex-col items-start justify-center rounded-md border border-line bg-subtle px-3 py-2 text-left transition-colors hover:border-line-strong focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/50"
                >
                  <span className="text-xs font-medium text-fg">
                    {account.name.split(" ")[0]}
                  </span>
                  <span className="text-xs text-muted">{account.role}</span>
                </button>
              ))}
            </div>
          </div>
        </Card>
        </div>
      </div>
    </main>
  );
}
