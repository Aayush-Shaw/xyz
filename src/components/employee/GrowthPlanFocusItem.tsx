import { ArrowRight } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import type { GrowthFocusArea, GrowthPriority } from "@/types";

type Props = {
  area: GrowthFocusArea;
};

const priorityBadge: Record<
  GrowthPriority,
  { label: string; variant: "danger" | "warn" | "brand" }
> = {
  high: { label: "High priority", variant: "danger" },
  medium: { label: "Medium priority", variant: "warn" },
  maintain: { label: "Maintain", variant: "brand" },
};

export function GrowthPlanFocusItem({ area }: Props) {
  const badge = priorityBadge[area.priority];

  return (
    <div className="space-y-2.5 rounded-md border border-line bg-raised p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-fg">{area.dimension}</span>
        <Badge variant={badge.variant}>{badge.label}</Badge>
      </div>

      <p className="text-xs leading-relaxed text-muted">{area.evidence}</p>

      <p className="text-sm font-medium leading-snug text-fg">{area.goal}</p>

      <ul className="space-y-1.5">
        {area.actions.map((action) => (
          <li key={action} className="flex items-start gap-2">
            <ArrowRight
              className="mt-0.5 size-3.5 shrink-0 text-brand"
              aria-hidden="true"
            />
            <span className="text-xs leading-relaxed text-fg">{action}</span>
          </li>
        ))}
      </ul>

      <p className="border-t border-line pt-2 text-xs leading-relaxed text-muted">
        <span className="font-medium text-fg">By next review: </span>
        {area.successMeasure}
      </p>
    </div>
  );
}
