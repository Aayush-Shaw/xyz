"use client";

import { useRouter } from "next/navigation";

import { LogOut, Users } from "lucide-react";

import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/lib/auth/AuthProvider";

export function AppHeader() {
  const { user, logout } = useAuth();
  const router = useRouter();

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  return (
    <header className="sticky top-0 z-30 h-14 border-b border-line bg-surface">
      <div className="mx-auto flex h-full max-w-5xl items-center justify-between gap-3 px-4 md:px-6">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-md border border-brand/40 bg-brand-strong">
            <Users className="size-4 text-brand" aria-hidden="true" />
          </span>
          <span className="text-sm font-semibold tracking-tight text-fg">
            XYZ Tech
          </span>
        </div>

        {user ? (
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-2">
              <Avatar name={user.name} />
              <span className="hidden text-sm text-muted sm:inline">
                {user.name}
              </span>
            </div>
            <Button
              variant="ghost"
              onClick={handleLogout}
              className="px-2.5 text-muted"
            >
              <LogOut className="size-4" aria-hidden="true" />
              <span>Log out</span>
            </Button>
          </div>
        ) : null}
      </div>
    </header>
  );
}
