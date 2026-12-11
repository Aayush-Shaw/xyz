"use client";

import { useId } from "react";

type Props = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label?: string;
  ariaLabel?: string;
  id?: string;
  disabled?: boolean;
};

export function Switch({
  checked,
  onCheckedChange,
  label,
  ariaLabel,
  id,
  disabled = false,
}: Props) {
  const generatedId = useId();
  const switchId = id ?? generatedId;

  return (
    <div className="inline-flex items-center gap-3">
      {label ? (
        <label
          htmlFor={switchId}
          className="cursor-pointer select-none text-sm text-fg"
        >
          {label}
        </label>
      ) : null}
      <button
        id={switchId}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label ? undefined : ariaLabel}
        disabled={disabled}
        onClick={() => onCheckedChange(!checked)}
        className="group inline-flex min-h-11 min-w-11 items-center justify-center focus-visible:outline-hidden disabled:pointer-events-none disabled:opacity-50"
      >
        <span
          className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors duration-200 group-focus-visible:ring-2 group-focus-visible:ring-brand/50 ${
            checked
              ? "border-brand/40 bg-brand-strong"
              : "border-line-strong bg-subtle"
          }`}
        >
          <span
            className={`size-4 rounded-full bg-brand-fg shadow-2xs transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
              checked ? "translate-x-4" : "translate-x-0.5"
            }`}
          />
        </span>
      </button>
    </div>
  );
}
