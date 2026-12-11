import { Card } from "@/components/ui/Card";
import { ScoreBar } from "@/components/ui/ScoreBar";
import { getUserById } from "@/data/users";
import { formatMonth } from "@/lib/months";
import { averageScore, scoreTone } from "@/lib/scores";
import type { Review } from "@/types";

type Props = {
  review: Review;
  isLatest: boolean;
  isLast: boolean;
};

const toneTextClasses = {
  brand: "text-brand-text",
  warn: "text-warn",
  danger: "text-danger",
};

export function TimelineItem({ review, isLatest, isLast }: Props) {
  const average = averageScore(review);
  const tone = scoreTone(average);
  const managerName = getUserById(review.managerId)?.name ?? "Manager";

  return (
    <li className="relative pl-6">
      {!isLast ? (
        <span
          aria-hidden="true"
          className="absolute left-[5px] top-3 bottom-[-16px] w-px bg-line"
        />
      ) : null}
      <span
        aria-hidden="true"
        className={`absolute left-0 top-1.5 size-[11px] rounded-full border-2 border-canvas ${
          isLatest ? "bg-brand" : "bg-line-strong"
        }`}
      />

      <Card className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-fg">
            {formatMonth(review.reviewMonth)}
          </span>
          <span
            className={`text-sm font-medium tabular-nums ${toneTextClasses[tone]}`}
          >
            {average.toFixed(1)}
          </span>
        </div>

        <div className="space-y-2">
          <ScoreBar label="Output" score={review.outputQuality} />
          <ScoreBar label="Attendance" score={review.attendance} />
          <ScoreBar label="Teamwork" score={review.teamwork} />
        </div>

        <p className="border-t border-line pt-3 text-sm leading-relaxed text-fg">
          {review.comment}
        </p>

        <p className="text-xs text-muted">Reviewed by {managerName}</p>
      </Card>
    </li>
  );
}
