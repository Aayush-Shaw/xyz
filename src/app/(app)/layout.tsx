"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";

import { AppHeader } from "@/components/layout/AppHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { dashboardPathForRole, useAuth } from "@/lib/auth/AuthProvider";

export default function AppAreaLayout({ children }: { children: ReactNode }) {
  const { user, isReady } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const expectedPrefix = user ? dashboardPathForRole(user.role) : null;
  const matchesExpectedRoute = Boolean(
    expectedPrefix &&
      (pathname === expectedPrefix || pathname.startsWith(`${expectedPrefix}/`)),
  );
  const isAuthorized = Boolean(isReady && user && matchesExpectedRoute);

  useEffect(() => {
    if (!isReady) {
      return;
    }
    if (!user) {
      router.replace("/login");
      return;
    }
    if (expectedPrefix && !matchesExpectedRoute) {
      router.replace(expectedPrefix);
    }
  }, [isReady, user, expectedPrefix, matchesExpectedRoute, router]);

  if (!isAuthorized) {
    return (
      <div aria-busy="true" className="flex min-h-dvh flex-col">
        <div className="pt-3 md:pt-4">
          <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-2 px-4 md:px-6">
            <Skeleton className="h-11 w-32 rounded-full md:h-10" />
            <div className="flex items-center gap-2">
              <Skeleton className="h-11 w-32 rounded-full md:h-10" />
              <Skeleton className="size-11 rounded-full md:size-10" />
            </div>
          </div>
        </div>
        <div className="mx-auto w-full max-w-[1600px] flex-1 space-y-4 px-4 py-6 md:px-6">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <AppHeader />
      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 md:px-6">
        {children}
      </main>
    </div>
  );
}
