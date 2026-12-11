"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { Skeleton } from "@/components/ui/Skeleton";
import { dashboardPathForRole, useAuth } from "@/lib/auth/AuthProvider";

export default function HomePage() {
  const { user, isReady } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isReady) {
      return;
    }
    router.replace(user ? dashboardPathForRole(user.role) : "/login");
  }, [isReady, user, router]);

  return (
    <main
      aria-busy="true"
      className="flex min-h-dvh items-center justify-center px-4"
    >
      <div className="w-full max-w-sm space-y-3">
        <Skeleton className="mx-auto h-10 w-10 rounded-lg" />
        <Skeleton className="mx-auto h-6 w-32" />
        <Skeleton className="h-48 w-full rounded-lg" />
      </div>
    </main>
  );
}
