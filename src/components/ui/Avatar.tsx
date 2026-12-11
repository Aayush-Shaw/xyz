type Size = "sm" | "md";

type Props = {
  name: string;
  size?: Size;
  className?: string;
};

const sizeClasses: Record<Size, string> = {
  sm: "size-8 text-xs md:size-7",
  md: "size-9 text-xs",
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0];
  const last = parts[parts.length - 1];

  if (!first) {
    return "?";
  }
  if (parts.length === 1 || !last) {
    return first.slice(0, 2).toUpperCase();
  }
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
}

export function Avatar({ name, size = "md", className = "" }: Props) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-line bg-subtle font-medium text-muted ${sizeClasses[size]} ${className}`}
    >
      {getInitials(name)}
    </span>
  );
}
