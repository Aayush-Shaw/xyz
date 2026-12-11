"use client";

import { useId } from "react";

import type { Score } from "@/types";

type Props = {
  label: string;
  value: Score | null;
  onChange: (score: Score) => void;
  disabled?: boolean;
  error?: string;
};

const scores: Score[] = [1, 2, 3, 4, 5];

export function ScoreSelector({
  label,
  value,
  onChange,
  disabled = false,
  error,
}: Props) {
  const labelId = useId();
  const errorId = `${labelId}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <span id={labelId} className="text-sm font-medium text-fg">
        {label}
      </span>
      <div
        role="group"
        aria-labelledby={labelId}
        aria-describedby={error ? errorId : undefined}
        className="grid grid-cols-5 gap-2"
      >
        {scores.map((score) => {
          const isSelected = value === score;
          return (
            <button
              key={score}
              type="button"
              disabled={disabled}
              aria-pressed={isSelected}
              onClick={() => onChange(score)}
              className={`h-11 rounded-md border text-sm font-medium tabular-nums transition-[transform,background-color,border-color,color] duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-95 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/50 disabled:pointer-events-none disabled:opacity-50 ${
                isSelected
                  ? "border-brand bg-brand-soft text-brand-text"
                  : "border-line-strong bg-raised text-muted hover:border-muted/50 hover:text-fg"
              }`}
            >
              {score}
            </button>
          );
        })}
      </div>
      <div className="flex items-center justify-between text-xs text-muted">
        <span>Needs work</span>
        <span>Excellent</span>
      </div>
      {error ? (
        <p id={errorId} className="text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
