import type { ComponentProps } from "react";

import { Loader2 } from "lucide-react";

type Variant = "primary" | "secondary" | "ghost";

type Props = ComponentProps<"button"> & {
  variant?: Variant;
  isLoading?: boolean;
};

const variantClasses: Record<Variant, string> = {
  primary: "border-brand/40 bg-brand-strong text-brand-fg hover:border-brand/70",
  secondary: "border-line-strong bg-raised text-fg hover:border-muted/50",
  ghost: "border-transparent bg-transparent text-muted hover:bg-subtle hover:text-fg",
};

export function Button({
  variant = "primary",
  isLoading = false,
  disabled = false,
  type = "button",
  className = "",
  children,
  ...rest
}: Props) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex h-11 md:h-10 items-center justify-center gap-2 rounded-md border px-4 text-sm font-medium transition-[transform,border-color,background-color,color] duration-150 active:scale-[0.97] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/50 disabled:pointer-events-none disabled:opacity-50 ${variantClasses[variant]} ${className}`}
      {...rest}
    >
      {isLoading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}
