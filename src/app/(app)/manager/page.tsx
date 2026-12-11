"use client";

import { useCallback, useMemo, useState } from "react";

import { AlertCircle, Sparkles } from "lucide-react";

import { EmployeeList } from "@/components/manager/EmployeeList";
import { EmployeeListSkeleton } from "@/components/manager/EmployeeListSkeleton";
import { HrChatSheet } from "@/components/manager/HrChatSheet";
import { MonthPicker } from "@/components/manager/MonthPicker";
import { ReviewDialog } from "@/components/manager/ReviewDialog";
import { ReviewProgress } from "@/components/manager/ReviewProgress";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Switch } from "@/components/ui/Switch";
import { useToast } from "@/components/ui/Toast";
import { getEmployees } from "@/data/users";
import { useLoad } from "@/hooks/useLoad";
import { useAuth } from "@/lib/auth/AuthProvider";
import { getReviewsForMonth } from "@/lib/data/reviews";
import { currentMonth, lastTwelveMonths } from "@/lib/months";
import type { Review, User } from "@/types";

export default function ManagerPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const months = useMemo(() => lastTwelveMonths(), []);
  const employees = useMemo(() => getEmployees(), []);

  const [selectedMonth, setSelectedMonth] = useState(() => currentMonth());
  const [showPendingOnly, setShowPendingOnly] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<User | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const loadMonthReviews = useCallback(
    () => getReviewsForMonth(selectedMonth),
    [selectedMonth],
  );
  const { data: reviews, isLoading, error, reload } = useLoad(loadMonthReviews);

  const reviewsByEmployeeId = useMemo(() => {
    const map = new Map<number, Review>();
    if (!reviews) {
      return map;
    }
    for (const review of reviews) {
      map.set(review.employeeId, review);
    }
    return map;
  }, [reviews]);

  const reviewedCount = useMemo(
    () => employees.filter((employee) => reviewsByEmployeeId.has(employee.id)).length,
    [employees, reviewsByEmployeeId],
  );

  const selectedReview = selectedEmployee
    ? (reviewsByEmployeeId.get(selectedEmployee.id) ?? null)
    : null;

  function handleSaved(employeeName: string) {
    setSelectedEmployee(null);
    reload();
    showToast(`Review saved for ${employeeName}`);
  }

  return (
    <div className="space-y-6 pb-20 md:pb-16">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <h1 className="font-heading text-xl font-semibold tracking-tight text-fg">
          Team reviews
        </h1>
        <MonthPicker
          value={selectedMonth}
          months={months}
          onChange={(month) => {
            setSelectedEmployee(null);
            setSelectedMonth(month);
          }}
        />
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4 md:flex-row md:items-center md:justify-between">
        <ReviewProgress
          reviewedCount={reviewedCount}
          totalCount={employees.length}
          isLoading={isLoading}
        />
        <Switch
          label="Pending only"
          checked={showPendingOnly}
          onCheckedChange={setShowPendingOnly}
        />
      </div>

      {isLoading ? (
        <EmployeeListSkeleton />
      ) : error ? (
        <EmptyState
          icon={AlertCircle}
          title="Couldn't load reviews"
          description="Something went wrong while loading this month's reviews."
          action={
            <Button variant="secondary" onClick={reload}>
              Try again
            </Button>
          }
        />
      ) : (
        <EmployeeList
          employees={employees}
          reviewsByEmployeeId={reviewsByEmployeeId}
          showPendingOnly={showPendingOnly}
          onSelectEmployee={setSelectedEmployee}
          onResetFilter={() => setShowPendingOnly(false)}
        />
      )}

      {user ? (
        <ReviewDialog
          employee={selectedEmployee}
          review={selectedReview}
          month={selectedMonth}
          managerId={user.id}
          onOpenChange={(isOpen) => {
            if (!isOpen) {
              setSelectedEmployee(null);
            }
          }}
          onSaved={handleSaved}
        />
      ) : null}

      <Button
        variant="secondary"
        onClick={() => setIsChatOpen(true)}
        className="fixed bottom-5 right-4 z-30 rounded-full border-brand/30 bg-surface px-4 shadow-float hover:border-brand/60 md:bottom-6 md:right-6"
      >
        <Sparkles className="size-4 text-brand" aria-hidden="true" />
        <span>Ask</span>
      </Button>

      <HrChatSheet
        open={isChatOpen}
        onOpenChange={setIsChatOpen}
        employees={employees}
        month={selectedMonth}
      />
    </div>
  );
}
