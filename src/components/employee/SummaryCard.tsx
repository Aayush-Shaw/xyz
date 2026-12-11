import { Card } from "@/components/ui/Card";
import { ScoreBar } from "@/components/ui/ScoreBar";
import { formatMonth } from "@/lib/months";
import { averageScore, scoreTone } from "@/lib/scores";
import type { Review } from "@/types";

type Props = {
  latestReview: Review;
};

const toneTextClasses = {
  brand: "text-brand-text",
  warn: "text-warn",
  danger: "text-danger",
};

export function SummaryCard({ latestReview }: Props) {
  const average = averageScore(latestReview);
  const tone = scoreTone(average);

  return (
    <Card className="space-y-4">
      <div>
        <p className="text-sm text-muted">
          Latest: {formatMonth(latestReview.reviewMonth)}
        </p>
        <div className="mt-1 flex items-baseline gap-2">
          <span
            className={`text-2xl font-semibold tabular-nums ${toneTextClasses[tone]}`}
          >
            {average.toFixed(1)}
          </span>
          <span className="text-sm text-muted">overall</span>
        </div>
      </div>

      <div className="space-y-2.5 border-t border-line pt-3">
        <ScoreBar label="Output" score={latestReview.outputQuality} />
        <ScoreBar label="Attendance" score={latestReview.attendance} />
        <ScoreBar label="Teamwork" score={latestReview.teamwork} />
      </div>
    </Card>
  );
}
