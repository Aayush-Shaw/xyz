import { useId } from "react";

type Size = "sm" | "md";

type Props = {
  size?: Size;
  className?: string;
};

const sizeClasses: Record<Size, string> = {
  sm: "h-3 w-auto aspect-[600/478] -translate-y-[0.5px]",
  md: "h-[18px] w-auto aspect-[600/478] -translate-y-[0.5px]",
};

const CHEVRON_PATH =
  "M 225.94 262 L 363.18 262 A 72 72 0 0 1 414.09 283.09 L 500 369 L 585.91 283.09 A 72 72 0 0 1 636.82 262 L 774.06 262 A 24 24 0 0 1 791.03 302.97 L 639.09 454.91 A 72 72 0 0 1 588.18 476 L 411.82 476 A 72 72 0 0 1 360.91 454.91 L 208.97 302.97 A 24 24 0 0 1 225.94 262 Z";

export function BrandLogo({ size = "sm", className = "" }: Props) {
  const uid = useId().replace(/:/g, "");
  const clipId = `${uid}-chevron`;
  const frontGradId = `${uid}-front`;
  const backGradId = `${uid}-back`;
  const shadowGradId = `${uid}-shadow`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="200 261 600 478"
      aria-hidden="true"
      className={`shrink-0 ${sizeClasses[size]} ${className}`}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={CHEVRON_PATH} />
        </clipPath>

        <linearGradient
          id={frontGradId}
          gradientUnits="userSpaceOnUse"
          x1="210"
          y1="268"
          x2="595"
          y2="473"
        >
          <stop offset="0%" stopColor="#3FCF8E" />
          <stop offset="50%" stopColor="#29B87D" />
          <stop offset="100%" stopColor="#1C8E61" />
        </linearGradient>

        <linearGradient
          id={backGradId}
          gradientUnits="userSpaceOnUse"
          x1="795"
          y1="268"
          x2="505"
          y2="463"
        >
          <stop offset="0%" stopColor="#3ECF8E" />
          <stop offset="55%" stopColor="#24A871" />
          <stop offset="100%" stopColor="#13734D" />
        </linearGradient>

        <linearGradient
          id={shadowGradId}
          gradientUnits="userSpaceOnUse"
          x1="552"
          y1="421"
          x2="667"
          y2="306"
        >
          <stop offset="0%" stopColor="#003B22" stopOpacity="0.78" />
          <stop offset="18%" stopColor="#005230" stopOpacity="0.54" />
          <stop offset="42%" stopColor="#006239" stopOpacity="0.24" />
          <stop offset="72%" stopColor="#13734D" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#13734D" stopOpacity="0" />
        </linearGradient>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        <rect x="190" y="253" width="620" height="235" fill={`url(#${backGradId})`} />
        <polygon points="497,369 617,489 830,489 830,253 600,253" fill={`url(#${shadowGradId})`} />
        <polygon points="180,253 384,253 619,488 180,488" fill={`url(#${frontGradId})`} />
      </g>

      <g transform="rotate(180 500 500)">
        <g clipPath={`url(#${clipId})`}>
          <rect x="190" y="253" width="620" height="235" fill={`url(#${backGradId})`} />
          <polygon points="497,369 617,489 830,489 830,253 600,253" fill={`url(#${shadowGradId})`} />
          <polygon points="180,253 384,253 619,488 180,488" fill={`url(#${frontGradId})`} />
        </g>
      </g>
    </svg>
  );
}
