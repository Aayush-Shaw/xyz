import type { ReactNode } from "react";

import type { LucideIcon } from "lucide-react";

type Props = {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
};

export function EmptyState({ icon: Icon, title, description, action }: Props) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-line bg-surface px-4 py-10 text-center">
      <div className="mb-3 flex size-11 items-center justify-center rounded-full border border-line bg-subtle text-muted">
        <Icon className="size-5" aria-hidden="true" />
      </div>
      <p className="font-heading text-sm font-medium text-fg">{title}</p>
      <p className="mt-1 max-w-xs text-sm text-muted">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
