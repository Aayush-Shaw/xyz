import type { Review } from "@/types";

export type ScoreTone = "danger" | "warn" | "brand";

export const scoreTextClasses: Record<ScoreTone, string> = {
  brand: "text-brand-text",
  warn: "text-warn",
  danger: "text-danger",
};

export function averageScore(review: Review): number {
  const mean = (review.outputQuality + review.attendance + review.teamwork) / 3;
  return Math.round(mean * 10) / 10;
}

export function scoreTone(score: number): ScoreTone {
  if (score < 3) {
    return "danger";
  }
  if (score < 4) {
    return "warn";
  }
  return "brand";
}
