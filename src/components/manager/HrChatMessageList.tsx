"use client";

import { useEffect, useRef } from "react";

import { Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatMonth } from "@/lib/months";

export type ChatMessage = {
  id: number;
  role: "user" | "assistant";
  text: string;
  isError?: boolean;
  retryQuestion?: string;
};

type Props = {
  messages: ChatMessage[];
  month: string;
  isContextLoading: boolean;
  contextError: string | null;
  isReplying: boolean;
  onRetryContext: () => void;
  onRetryQuestion: (question: string, messageId: number) => void;
};

export function HrChatMessageList({
  messages,
  month,
  isContextLoading,
  contextError,
  isReplying,
  onRetryContext,
  onRetryQuestion,
}: Props) {
  const listEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    listEndRef.current?.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
    });
  }, [messages, isReplying]);

  return (
    <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4 md:px-5">
      {isContextLoading ? (
        <div aria-busy="true" className="space-y-3">
          <Skeleton className="h-12 w-4/5" />
          <Skeleton className="h-10 w-3/5" />
        </div>
      ) : contextError ? (
        <div className="space-y-2 rounded-lg border border-line bg-raised p-3">
          <p className="text-sm text-muted">
            Couldn&apos;t load review data. Try again.
          </p>
          <Button
            variant="secondary"
            onClick={onRetryContext}
            className="border-brand/30"
          >
            Try again
          </Button>
        </div>
      ) : messages.length === 0 ? (
        <p className="text-sm text-muted">
          Ask about review status, low scores, or score trends for{" "}
          {formatMonth(month)}.
        </p>
      ) : null}

      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
        >
          <div
            className={`animate-fade-in max-w-[85%] space-y-2 rounded-lg border px-3 py-2.5 text-sm leading-relaxed ${
              msg.role === "user"
                ? "border-brand/40 bg-brand-strong text-brand-fg"
                : "border-brand/20 bg-raised text-fg"
            }`}
          >
            {msg.role === "assistant" ? (
              <div className="flex items-center gap-1.5">
                <Sparkles className="size-3.5 text-brand" aria-hidden="true" />
                <Badge variant="brand">AI</Badge>
              </div>
            ) : null}
            <p className="wrap-break-word">{msg.text}</p>
            {msg.isError && msg.retryQuestion ? (
              <Button
                variant="secondary"
                disabled={isReplying}
                onClick={() => onRetryQuestion(msg.retryQuestion ?? "", msg.id)}
                className="border-brand/30 text-xs"
              >
                Try again
              </Button>
            ) : null}
          </div>
        </div>
      ))}

      {isReplying ? (
        <div className="flex justify-start">
          <div
            aria-label="Generating reply"
            className="flex items-center gap-1.5 rounded-lg border border-brand/20 bg-raised px-3.5 py-3"
          >
            <span className="size-1.5 animate-pulse rounded-full bg-brand" />
            <span className="size-1.5 animate-pulse rounded-full bg-brand [animation-delay:150ms]" />
            <span className="size-1.5 animate-pulse rounded-full bg-brand [animation-delay:300ms]" />
          </div>
        </div>
      ) : null}
      <div ref={listEndRef} />
    </div>
  );
}
