"use client";

import { useRouter } from "next/navigation";

import { BrandLogo } from "@/components/layout/BrandLogo";
import { SettingsMenu } from "@/components/layout/SettingsMenu";
import { Avatar } from "@/components/ui/Avatar";
import { useAuth } from "@/lib/auth/AuthProvider";

export function AppHeader() {
  const { user, logout } = useAuth();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    router.replace("/login");
  }

  return (
    <header className="pointer-events-none sticky top-0 z-30 pt-3 md:pt-4">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-2 px-4 md:px-6">
        <nav
          aria-label="Brand"
          className="pointer-events-auto inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-line bg-surface px-3.5 shadow-float md:h-10"
        >
          <BrandLogo size="sm" />
          <span className="font-heading text-base font-semibold leading-none tracking-tight text-fg whitespace-nowrap">
            XYZ Tech
          </span>
        </nav>

        <nav
          aria-label="Account"
          className="pointer-events-auto flex min-w-0 items-center gap-2"
        >
          {user ? (
            <div className="flex h-11 min-w-0 items-center gap-2 rounded-full border border-line bg-surface pl-3 pr-1.5 shadow-float md:h-10">
              <span className="min-w-0 truncate text-sm font-medium text-fg">
                {user.name}
              </span>
              <Avatar name={user.name} size="sm" />
            </div>
          ) : null}

          <SettingsMenu
            onLogout={() => {
              void handleLogout();
            }}
          />
        </nav>
      </div>
    </header>
  );
}
