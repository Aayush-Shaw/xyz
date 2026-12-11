import { Skeleton } from "@/components/ui/Skeleton";

type Props = {
  reviewedCount: number;
  totalCount: number;
  isLoading: boolean;
};

export function ReviewProgress({
  reviewedCount,
  totalCount,
  isLoading,
}: Props) {
  if (isLoading) {
    return (
      <div aria-busy="true" className="w-full space-y-2 md:max-w-xs">
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-1.5 w-full rounded-full" />
      </div>
    );
  }

  const percent =
    totalCount > 0 ? Math.min(100, Math.round((reviewedCount / totalCount) * 100)) : 0;

  return (
    <div className="w-full space-y-2 md:max-w-xs">
      <p className="text-sm text-muted">
        <span className="font-medium tabular-nums text-fg">{reviewedCount}</span> of{" "}
        <span className="tabular-nums">{totalCount}</span> reviewed
      </p>
      <div
        role="progressbar"
        aria-valuenow={reviewedCount}
        aria-valuemin={0}
        aria-valuemax={totalCount}
        aria-label="Monthly review progress"
        className="h-1.5 w-full overflow-hidden rounded-full bg-subtle"
      >
        <div
          className="h-full rounded-full bg-brand transition-[width] duration-300 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
