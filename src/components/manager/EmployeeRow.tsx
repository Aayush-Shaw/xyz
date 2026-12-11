"use client";

import { ChevronRight } from "lucide-react";

import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { averageScore, scoreTone } from "@/lib/scores";
import type { Review, User } from "@/types";

type Props = {
  employee: User;
  review: Review | null;
  onSelect: (employee: User) => void;
};

const scoreTextClasses = {
  brand: "text-brand-text",
  warn: "text-warn",
  danger: "text-danger",
};

export function EmployeeRow({ employee, review, onSelect }: Props) {
  const average = review ? averageScore(review) : null;
  const tone = average !== null ? scoreTone(average) : null;

  return (
    <button
      type="button"
      onClick={() => onSelect(employee)}
      className="flex min-h-[62px] w-full items-center justify-between gap-3 rounded-lg border border-line bg-surface px-4 py-3 text-left transition-colors hover:border-line-strong hover:bg-raised focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/50"
    >
      <div className="flex min-w-0 items-center gap-3">
        <Avatar name={employee.name} />
        <span className="truncate text-sm font-medium text-fg">
          {employee.name}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        {review && average !== null && tone !== null ? (
          <>
            <Badge variant="brand">Reviewed</Badge>
            <span
              className={`min-w-[2rem] text-right text-sm font-medium tabular-nums ${scoreTextClasses[tone]}`}
            >
              {average.toFixed(1)}
            </span>
          </>
        ) : (
          <Badge variant="neutral">Pending</Badge>
        )}
        <ChevronRight className="size-4 text-muted" aria-hidden="true" />
      </div>
    </button>
  );
}
