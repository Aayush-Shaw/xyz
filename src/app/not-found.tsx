import Link from "next/link";

import { FileQuestion } from "lucide-react";

import { EmptyState } from "@/components/ui/EmptyState";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <EmptyState
          icon={FileQuestion}
          title="Page not found"
          description="The page you asked for does not exist."
          action={
            <Link
              href="/"
              className="inline-flex h-11 md:h-10 items-center justify-center rounded-md border border-brand/40 bg-brand-strong px-4 text-sm font-medium text-brand-fg transition-colors hover:border-brand/70 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/50"
            >
              Go home
            </Link>
          }
        />
      </div>
    </main>
  );
}
