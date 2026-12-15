"use client";

import { useCallback } from "react";

import { RefreshCw, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { createAiCache, useCachedAi } from "@/hooks/useCachedAi";
import { summarizeTrend } from "@/lib/ai/trendSummary";
import type { Review } from "@/types";

type Props = {
  employeeId: number;
  employeeName: string;
  reviews: Review[];
};

const summaryCache = createAiCache<string>();

export function TrendSummaryCard({ employeeId, employeeName, reviews }: Props) {
  const latestReview = reviews[0] ?? null;
  const cacheKey =
    reviews.length >= 2 && latestReview
      ? `${employeeId}:${latestReview.id}`
      : null;

  const loadSummary = useCallback(
    () => summarizeTrend(employeeName, reviews),
    [employeeName, reviews],
  );

  const {
    data: displayText,
    isLoading,
    hasError,
    refresh,
  } = useCachedAi(summaryCache, cacheKey, loadSummary);

  return (
    <Card className="space-y-3 border-brand/20">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="size-4 text-brand" aria-hidden="true" />
          <span className="font-heading text-sm font-medium text-fg">Performance trend</span>
          <Badge variant="brand">AI</Badge>
        </div>
        {cacheKey ? (
          <button
            type="button"
            aria-label="Refresh summary"
            disabled={isLoading}
            onClick={refresh}
            className="inline-flex size-11 md:size-8 items-center justify-center rounded-md text-muted transition-colors hover:bg-subtle hover:text-fg focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/50 disabled:pointer-events-none disabled:opacity-50"
          >
            <RefreshCw
              className={`size-4 ${isLoading ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
          </button>
        ) : null}
      </div>

      {!cacheKey ? (
        <p className="text-sm text-muted">
          A summary appears after your second review.
        </p>
      ) : isLoading ? (
        <div aria-busy="true" className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      ) : hasError || !displayText ? (
        <div className="space-y-2.5">
          <p className="text-sm text-muted">Couldn&apos;t generate this. Try again.</p>
          <Button
            variant="secondary"
            onClick={refresh}
            className="border-brand/30"
          >
            Try again
          </Button>
        </div>
      ) : (
        <p className="animate-fade-in wrap-break-word text-sm leading-relaxed text-fg">
          {displayText}
        </p>
      )}
    </Card>
  );
}
