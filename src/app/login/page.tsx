"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";

import { Eye, EyeOff } from "lucide-react";

import { BrandLogo } from "@/components/layout/BrandLogo";
import { ThemeSwitch } from "@/components/layout/ThemeSwitch";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { getUserEmail, users } from "@/data/users";
import { dashboardPathForRole, useAuth } from "@/lib/auth/AuthProvider";

const demoUsernames = new Set(["ravi", "priya", "sneha", "rohan"]);
const demoAccounts = users.filter((u) => demoUsernames.has(u.username));

export default function LoginPage() {
  const { user, isReady, login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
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
          <Skeleton className="mx-auto h-7 w-36 rounded-md" />
          <Skeleton className="mx-auto h-4 w-28" />
          <Skeleton className="h-72 w-full rounded-lg" />
        </div>
      </main>
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Enter both email and password.");
      return;
    }
    if (!trimmedEmail.includes("@")) {
      setError("Enter a valid email address, such as ravi@xyztech.com.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const result = await login(trimmedEmail, password);
    if (!result.user) {
      setIsSubmitting(false);
      setError(result.error ?? "Couldn't sign in. Try again.");
      return;
    }

    router.replace(dashboardPathForRole(result.user.role));
  }

  function handleSelectDemo(demoEmail: string, demoPassword: string) {
    setEmail(demoEmail);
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
            <div className="flex items-center justify-center gap-2.5">
              <BrandLogo size="md" />
              <h1 className="font-heading text-2xl font-semibold leading-none tracking-tight text-fg">
                XYZ Tech
              </h1>
            </div>
            <p className="mt-2 text-sm text-muted">Monthly check-ins</p>
          </div>

          <Card className="p-5">
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <Input
                label="Email"
                name="email"
                type="email"
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect="off"
                placeholder="ravi@xyztech.com"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (error) {
                    setError(null);
                  }
                }}
              />

              <Input
                label="Password"
                name="password"
                type={isPasswordVisible ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter password"
                value={password}
                rightElement={
                  <button
                    type="button"
                    onClick={() => setIsPasswordVisible((prev) => !prev)}
                    aria-label={isPasswordVisible ? "Hide password" : "Show password"}
                    aria-pressed={isPasswordVisible}
                    className="absolute right-0 top-1/2 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-md text-muted transition-colors hover:text-fg focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/50 md:size-10"
                  >
                    {isPasswordVisible ? (
                      <EyeOff className="size-4" aria-hidden="true" />
                    ) : (
                      <Eye className="size-4" aria-hidden="true" />
                    )}
                  </button>
                }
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

              <Button type="submit" isLoading={isSubmitting} className="w-full">
                {isSubmitting ? "Logging in..." : "Log in"}
              </Button>
            </form>

            <div className="mt-5 border-t border-line pt-4">
              <p className="mb-2.5 text-sm text-muted">Demo accounts</p>
              <div className="grid grid-cols-2 gap-2">
                {demoAccounts.map((account) => (
                  <button
                    key={account.id}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() =>
                      handleSelectDemo(getUserEmail(account.username), account.password)
                    }
                    className="flex min-h-11 flex-col items-start justify-center rounded-md border border-line bg-subtle px-3 py-2 text-left transition-colors hover:border-line-strong disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/50"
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
