"use client";

import { useId } from "react";
import type { ComponentProps, ReactNode } from "react";

type Props = ComponentProps<"input"> & {
  label: string;
  error?: string;
  rightElement?: ReactNode;
};

export function Input({
  label,
  error,
  rightElement,
  id,
  className = "",
  ...rest
}: Props) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  const inputClassName = `h-11 md:h-10 w-full rounded-md border bg-raised text-base text-fg placeholder:text-faint transition-colors focus:outline-hidden focus:ring-2 ${
    rightElement ? "pl-3 pr-12" : "px-3"
  } ${
    error
      ? "border-danger focus:border-danger focus:ring-danger/50"
      : "border-line-strong focus:border-brand focus:ring-brand/50"
  } ${className}`;

  const inputElement = (
    <input
      id={inputId}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? errorId : undefined}
      className={inputClassName}
      {...rest}
    />
  );

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-sm font-medium text-fg">
        {label}
      </label>
      {rightElement ? (
        <div className="relative">
          {inputElement}
          {rightElement}
        </div>
      ) : (
        inputElement
      )}
      {error ? (
        <p id={errorId} className="text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
