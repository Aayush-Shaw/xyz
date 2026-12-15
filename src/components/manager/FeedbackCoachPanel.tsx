"use client";

import { useState } from "react";

import { Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { improveFeedback } from "@/lib/ai/feedbackCoach";
import type { FeedbackCoachResult } from "@/lib/ai/feedbackCoach";
import type { Score } from "@/types";

type Props = {
  employeeName: string;
  outputQuality: Score | null;
  attendance: Score | null;
  teamwork: Score | null;
  comment: string;
  isFormBusy: boolean;
  onUseComment: (text: string) => void;
};

export function FeedbackCoachPanel({
  employeeName,
  outputQuality,
  attendance,
  teamwork,
  comment,
  isFormBusy,
  onUseComment,
}: Props) {
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [result, setResult] = useState<FeedbackCoachResult | null>(null);

  const canImprove = comment.trim().length >= 10 && !isFormBusy && !isLoading;

  async function handleImprove() {
    if (!canImprove) {
      return;
    }

    setIsLoading(true);
    setHasError(false);

    try {
      const suggestion = await improveFeedback({
        employeeName,
        outputQuality,
        attendance,
        teamwork,
        comment,
      });
      setResult(suggestion);
    } catch {
      setResult(null);
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  }

  function handleDismiss() {
    setResult(null);
    setHasError(false);
  }

  function handleApply() {
    if (!result) {
      return;
    }
    onUseComment(result.improved);
    setResult(null);
    setHasError(false);
  }

  return (
    <div className="space-y-3">
      <Button
        variant="secondary"
        disabled={!canImprove}
        isLoading={isLoading}
        onClick={handleImprove}
        className="border-brand/30"
      >
        <Sparkles className="size-4 text-brand" aria-hidden="true" />
        <span>Improve with AI</span>
      </Button>

      {isLoading ? (
        <Card className="space-y-2 border-brand/20">
          <div aria-busy="true" className="space-y-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        </Card>
      ) : hasError ? (
        <Card className="space-y-2.5 border-brand/20">
          <p className="text-sm text-muted">Couldn&apos;t generate this. Try again.</p>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={handleImprove}
              className="border-brand/30"
            >
              Try again
            </Button>
            <Button variant="ghost" onClick={handleDismiss}>
              Dismiss
            </Button>
          </div>
        </Card>
      ) : result ? (
        <Card className="animate-fade-in space-y-3 border-brand/20">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-brand" aria-hidden="true" />
            <span className="text-sm font-medium text-fg">Suggested wording</span>
            <Badge variant="brand">AI</Badge>
          </div>

          <p className="rounded-md border border-line bg-raised p-2.5 text-sm leading-relaxed text-fg">
            {result.improved}
          </p>

          {result.tips.length > 0 ? (
            <ul className="list-disc space-y-1 pl-4 text-xs text-muted">
              {result.tips.map((tip, index) => (
                <li key={`${index}-${tip}`}>{tip}</li>
              ))}
            </ul>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              onClick={handleApply}
              className="border-brand/30"
            >
              Use this comment
            </Button>
            <Button variant="ghost" onClick={handleDismiss}>
              Dismiss
            </Button>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
