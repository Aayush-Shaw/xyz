import type { ReactNode } from "react";

type Props = {
  className?: string;
  children: ReactNode;
};

export function Card({ className = "", children }: Props) {
  return (
    <div className={`rounded-2xl border border-line/70 bg-transparent backdrop-blur-xs p-4 ${className}`}>
      {children}
    </div>
  );
}
