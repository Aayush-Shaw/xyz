import type { ReactNode } from "react";

type Variant = "brand" | "neutral" | "warn" | "danger";

type Props = {
  variant?: Variant;
  className?: string;
  children: ReactNode;
};

const variantClasses: Record<Variant, string> = {
  brand: "border-transparent bg-brand-soft text-brand-text",
  neutral: "border-line bg-subtle text-muted",
  warn: "border-warn/25 bg-warn/10 text-warn",
  danger: "border-danger/25 bg-danger/10 text-danger",
};

export function Badge({ variant = "neutral", className = "", children }: Props) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
