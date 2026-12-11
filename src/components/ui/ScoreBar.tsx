import { scoreTone } from "@/lib/scores";

type Props = {
  label: string;
  score: number;
};

const fillClasses = {
  brand: "bg-brand",
  warn: "bg-warn",
  danger: "bg-danger",
};

const textClasses = {
  brand: "text-brand-text",
  warn: "text-warn",
  danger: "text-danger",
};

export function ScoreBar({ label, score }: Props) {
  const tone = scoreTone(score);
  const percent = Math.max(0, Math.min(100, (score / 5) * 100));

  return (
    <div className="grid grid-cols-[6rem_1fr_2rem] items-center gap-3">
      <span className="truncate text-sm text-muted">{label}</span>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-subtle">
        <div
          className={`h-full rounded-full transition-[width] duration-300 ease-out ${fillClasses[tone]}`}
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className={`text-right text-sm font-medium tabular-nums ${textClasses[tone]}`}>
        {score}
      </span>
    </div>
  );
}
