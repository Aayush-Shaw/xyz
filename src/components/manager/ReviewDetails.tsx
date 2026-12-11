"use client";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ScoreBar } from "@/components/ui/ScoreBar";
import { averageScore, scoreTone } from "@/lib/scores";
import type { Review } from "@/types";

type Props = {
  review: Review;
  onClose: () => void;
};

const toneTextClasses = {
  brand: "text-brand-text",
  warn: "text-warn",
  danger: "text-danger",
};

export function ReviewDetails({ review, onClose }: Props) {
  const average = averageScore(review);
  const tone = scoreTone(average);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between rounded-lg border border-line bg-raised px-3.5 py-3">
        <div className="flex items-baseline gap-2">
          <span
            className={`text-2xl font-semibold tabular-nums ${toneTextClasses[tone]}`}
          >
            {average.toFixed(1)}
          </span>
          <span className="text-sm text-muted">overall</span>
        </div>
        <Badge variant="brand">Reviewed</Badge>
      </div>

      <div className="space-y-2.5">
        <ScoreBar label="Output" score={review.outputQuality} />
        <ScoreBar label="Attendance" score={review.attendance} />
        <ScoreBar label="Teamwork" score={review.teamwork} />
      </div>

      <div className="space-y-1.5">
        <p className="text-sm font-medium text-fg">Comment</p>
        <p className="rounded-md border border-line bg-raised p-3 text-sm leading-relaxed text-fg">
          {review.comment}
        </p>
      </div>

      <div className="flex justify-end pt-1">
        <Button
          variant="secondary"
          onClick={onClose}
          className="w-full md:w-auto"
        >
          Close
        </Button>
      </div>
    </div>
  );
}
