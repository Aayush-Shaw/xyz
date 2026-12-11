"use client";

import { useCallback } from "react";

import { AlertCircle, ClipboardList } from "lucide-react";

import { GrowthPlanCard } from "@/components/employee/GrowthPlanCard";
import { ReviewTimeline } from "@/components/employee/ReviewTimeline";
import { SummaryCard } from "@/components/employee/SummaryCard";
import { TimelineSkeleton } from "@/components/employee/TimelineSkeleton";
import { TrendSummaryCard } from "@/components/employee/TrendSummaryCard";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { useLoad } from "@/hooks/useLoad";
import { useAuth } from "@/lib/auth/AuthProvider";
import { getReviewsForEmployee } from "@/lib/data/reviews";

export default function EmployeePage() {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const firstName = user?.name.split(" ")[0] ?? "there";

  const loadReviews = useCallback(() => {
    if (userId === null) {
      return Promise.resolve([]);
    }
    return getReviewsForEmployee(userId);
  }, [userId]);

  const { data: reviews, isLoading, error, reload } = useLoad(loadReviews);
  const latestReview = reviews?.[0] ?? null;

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-xl font-semibold tracking-tight text-fg">
        Hi, {firstName}
      </h1>

      {isLoading ? (
        <TimelineSkeleton />
      ) : error ? (
        <EmptyState
          icon={AlertCircle}
          title="Couldn't load your reviews"
          description="Something went wrong while loading your review history."
          action={
            <Button variant="secondary" onClick={reload}>
              Try again
            </Button>
          }
        />
      ) : !reviews || !user ? (
        <EmptyState
          icon={ClipboardList}
          title="No reviews yet"
          description="Your monthly performance check-ins will appear here once your manager submits your first review."
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 animate-fade-in md:grid-cols-[1fr_21rem] md:items-start lg:grid-cols-[1fr_24rem]">
          <aside className="space-y-4 md:col-start-2 md:row-start-1">
            {latestReview ? <SummaryCard latestReview={latestReview} /> : null}
            <GrowthPlanCard
              employeeId={user.id}
              employeeName={user.name}
              reviews={reviews}
            />
            {latestReview ? (
              <TrendSummaryCard
                employeeId={user.id}
                employeeName={user.name}
                reviews={reviews}
              />
            ) : null}
          </aside>

          <section className="space-y-3 md:col-start-1 md:row-start-1">
            <h2 className="font-heading text-sm font-medium text-fg">History</h2>
            {reviews.length === 0 ? (
              <EmptyState
                icon={ClipboardList}
                title="No reviews yet"
                description="Your monthly performance check-ins will appear here once your manager submits your first review."
              />
            ) : (
              <ReviewTimeline reviews={reviews} />
            )}
          </section>
        </div>
      )}
    </div>
  );
}
