"use client";

import { useEffect, useState } from "react";

import { CheckCircle2, Compass, RefreshCw, Target } from "lucide-react";

import { GrowthPlanFocusItem } from "@/components/employee/GrowthPlanFocusItem";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { generateGrowthPlan } from "@/lib/ai/growthPlan";
import type { GrowthPlan, Review } from "@/types";

type Props = {
  employeeId: number;
  employeeName: string;
  reviews: Review[];
};

type PlanState = {
  forKey: string;
  forRefresh: number;
  plan: GrowthPlan | null;
  hasError: boolean;
};

const growthPlanCache = new Map<string, GrowthPlan>();

export function GrowthPlanCard({ employeeId, employeeName, reviews }: Props) {
  const latestReview = reviews[0] ?? null;
  const cacheKey =
    reviews.length >= 1 && latestReview
      ? `${employeeId}:${latestReview.id}`
      : null;

  const [initialCached] = useState<GrowthPlan | null>(() =>
    cacheKey ? (growthPlanCache.get(cacheKey) ?? null) : null,
  );
  const [refreshCount, setRefreshCount] = useState(0);
  const [state, setState] = useState<PlanState | null>(null);

  const hasInitialCache =
    cacheKey !== null && initialCached !== null && refreshCount === 0;
  const isSettled =
    cacheKey !== null &&
    state !== null &&
    state.forKey === cacheKey &&
    state.forRefresh === refreshCount;
  const isLoading = cacheKey !== null && !hasInitialCache && !isSettled;

  useEffect(() => {
    if (!cacheKey || hasInitialCache) {
      return;
    }

    let isCancelled = false;

    generateGrowthPlan(employeeName, reviews)
      .then((plan) => {
        if (isCancelled) {
          return;
        }
        growthPlanCache.set(cacheKey, plan);
        setState({
          forKey: cacheKey,
          forRefresh: refreshCount,
          plan,
          hasError: false,
        });
      })
      .catch(() => {
        if (isCancelled) {
          return;
        }
        setState({
          forKey: cacheKey,
          forRefresh: refreshCount,
          plan: null,
          hasError: true,
        });
      });

    return () => {
      isCancelled = true;
    };
  }, [cacheKey, hasInitialCache, refreshCount, employeeName, reviews]);

  function handleRefresh() {
    if (!cacheKey || isLoading) {
      return;
    }
    growthPlanCache.delete(cacheKey);
    setRefreshCount((prev) => prev + 1);
  }

  const plan = hasInitialCache ? initialCached : isSettled ? state.plan : null;
  const hasError = isSettled ? state.hasError : false;
  const reviewCountUsed = Math.min(reviews.length, 3);

  return (
    <Card className="space-y-4 border-brand/20">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Target className="size-4 text-brand" aria-hidden="true" />
          <span className="font-heading text-sm font-medium text-fg">
            Personal growth plan
          </span>
          <Badge variant="brand">AI</Badge>
        </div>
        {cacheKey ? (
          <button
            type="button"
            aria-label="Refresh growth plan"
            disabled={isLoading}
            onClick={handleRefresh}
            className="inline-flex size-11 items-center justify-center rounded-md text-muted transition-colors hover:bg-subtle hover:text-fg focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/50 disabled:pointer-events-none disabled:opacity-50 md:size-8"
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
          Your personal growth plan becomes available after your first monthly
          review.
        </p>
      ) : isLoading ? (
        <div aria-busy="true" className="space-y-3">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      ) : hasError || !plan ? (
        <div className="space-y-2.5">
          <p className="text-sm text-muted">
            Couldn&apos;t generate this. Try again.
          </p>
          <Button
            variant="secondary"
            onClick={handleRefresh}
            className="border-brand/30"
          >
            Try again
          </Button>
        </div>
      ) : (
        <div className="animate-fade-in space-y-4">
          {plan.isLimitedHistory ? (
            <p className="rounded-md border border-warn/25 bg-warn/10 px-3 py-2 text-xs text-warn">
              Based on 1 review — priorities will sharpen as more monthly
              check-ins are added.
            </p>
          ) : null}

          <div className="rounded-md border border-brand/20 bg-brand-soft px-3 py-2.5">
            <p className="text-xs font-medium text-brand-text">Overall goal</p>
            <p className="mt-1 text-sm font-medium leading-snug text-fg">
              {plan.overallGoal}
            </p>
          </div>

          <div className="flex items-start gap-2.5">
            <CheckCircle2
              className="mt-0.5 size-4 shrink-0 text-brand"
              aria-hidden="true"
            />
            <div>
              <p className="text-xs font-medium text-muted">
                What&apos;s going well
              </p>
              <p className="mt-0.5 text-sm leading-relaxed text-fg">
                {plan.strength}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-muted">
              {plan.focusAreas[0]?.priority === "maintain"
                ? "Keep building momentum"
                : "Areas to improve"}
            </p>
            <div className="space-y-2.5">
              {plan.focusAreas.map((area, index) => (
                <GrowthPlanFocusItem
                  key={`${area.dimension}-${index}`}
                  area={area}
                />
              ))}
            </div>
          </div>

          <div className="rounded-md border border-line bg-raised p-3">
            <div className="flex items-center gap-1.5 text-xs font-medium text-brand-text">
              <Compass className="size-3.5 text-brand" aria-hidden="true" />
              <span>Start today</span>
            </div>
            <p className="mt-1 text-sm leading-relaxed text-fg">
              {plan.nextStep}
            </p>
          </div>

          <p className="text-xs text-muted">
            Guidance based on your last {reviewCountUsed} review
            {reviewCountUsed === 1 ? "" : "s"}.
          </p>
        </div>
      )}
    </Card>
  );
}
