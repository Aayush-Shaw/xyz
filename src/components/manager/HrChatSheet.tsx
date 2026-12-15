"use client";

import { useCallback, useRef, useState } from "react";
import type { FormEvent } from "react";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { SendHorizontal, Sparkles, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { HrChatMessageList } from "@/components/manager/HrChatMessageList";
import type { ChatMessage } from "@/components/manager/HrChatMessageList";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useLoad } from "@/hooks/useLoad";
import { askHrAssistant } from "@/lib/ai/hrAssistant";
import { getAllReviews } from "@/lib/data/reviews";
import { formatMonth } from "@/lib/months";
import { soft } from "@/lib/motion";
import type { Review, User } from "@/types";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employees: User[];
  month: string;
};

const SUGGESTIONS = [
  "Who hasn't been reviewed this month?",
  "Who has the lowest scores?",
  "Who improved the most?",
];

export function HrChatSheet({ open, onOpenChange, employees, month }: Props) {
  const isDesktop = useIsDesktop();

  const loadAll = useCallback(
    () => (open ? getAllReviews() : Promise.resolve<Review[] | null>(null)),
    [open],
  );
  const {
    data: allReviews,
    isLoading: isContextLoading,
    error: contextError,
    reload,
  } = useLoad(loadAll);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isReplying, setIsReplying] = useState(false);
  const nextIdRef = useRef(0);

  async function submitQuestion(rawQuestion: string, retryMessageId?: number) {
    const question = rawQuestion.trim();
    if (!question || isReplying || !allReviews) {
      return;
    }

    if (retryMessageId !== undefined) {
      setMessages((prev) => prev.filter((msg) => msg.id !== retryMessageId));
    } else {
      nextIdRef.current += 1;
      const userMsg: ChatMessage = { id: nextIdRef.current, role: "user", text: question };
      setMessages((prev) => [...prev, userMsg]);
      setInput("");
    }
    setIsReplying(true);

    try {
      const answer = await askHrAssistant(question, {
        employees,
        reviews: allReviews,
        month,
      });
      nextIdRef.current += 1;
      setMessages((prev) => [
        ...prev,
        { id: nextIdRef.current, role: "assistant", text: answer },
      ]);
    } catch {
      nextIdRef.current += 1;
      setMessages((prev) => [
        ...prev,
        {
          id: nextIdRef.current,
          role: "assistant",
          text: "Couldn't generate this. Try again.",
          isError: true,
          retryQuestion: question,
        },
      ]);
    } finally {
      setIsReplying(false);
    }
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitQuestion(input);
  }

  const isDisabled = isContextLoading || Boolean(contextError) || isReplying;

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open ? (
          <DialogPrimitive.Portal forceMount>
            <DialogPrimitive.Overlay asChild forceMount>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="fixed inset-0 z-40 bg-overlay backdrop-blur-[2px]"
              />
            </DialogPrimitive.Overlay>

            <div className="pointer-events-none fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end">
              <DialogPrimitive.Content asChild forceMount>
                <motion.div
                  initial={isDesktop ? { x: "100%" } : { y: "100%" }}
                  animate={isDesktop ? { x: 0, transition: soft } : { y: 0, transition: soft }}
                  exit={
                    isDesktop
                      ? { x: "100%", transition: { duration: 0.2, ease: "easeIn" } }
                      : { y: "100%", transition: { duration: 0.2, ease: "easeIn" } }
                  }
                  className="pointer-events-auto flex h-[85dvh] w-full flex-col rounded-t-2xl border border-b-0 border-line bg-surface shadow-float focus-visible:outline-hidden md:h-dvh md:max-w-md md:rounded-none md:rounded-l-xl md:border-b md:border-r-0"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3.5 md:px-5">
                    <div className="flex items-center gap-2">
                      <Sparkles className="size-4 text-brand" aria-hidden="true" />
                      <DialogPrimitive.Title className="font-heading text-base font-semibold tracking-tight text-fg">
                        HR assistant
                      </DialogPrimitive.Title>
                      <Badge variant="brand">AI</Badge>
                    </div>
                    <DialogPrimitive.Close asChild>
                      <button
                        type="button"
                        aria-label="Close"
                        className="inline-flex size-11 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-subtle hover:text-fg focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/50 md:size-9"
                      >
                        <X className="size-4" aria-hidden="true" />
                      </button>
                    </DialogPrimitive.Close>
                  </div>

                  <DialogPrimitive.Description className="sr-only">
                    Ask questions about team reviews for {formatMonth(month)}.
                  </DialogPrimitive.Description>

                  <HrChatMessageList
                    messages={messages}
                    month={month}
                    isContextLoading={isContextLoading}
                    contextError={contextError}
                    isReplying={isReplying}
                    onRetryContext={reload}
                    onRetryQuestion={(q, id) => void submitQuestion(q, id)}
                  />

                  <div className="space-y-2.5 border-t border-line px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:px-5">
                    <div className="flex flex-wrap gap-1.5">
                      {SUGGESTIONS.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          disabled={isDisabled}
                          onClick={() => void submitQuestion(suggestion)}
                          className="min-h-11 rounded-full border border-brand/30 bg-raised px-3 py-1.5 text-xs text-fg transition-colors hover:border-brand/60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/50 disabled:pointer-events-none disabled:opacity-50 md:min-h-9"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>

                    <form onSubmit={handleFormSubmit} className="flex items-center gap-2">
                      <label htmlFor="hr-chat-input" className="sr-only">
                        Ask a question
                      </label>
                      <input
                        id="hr-chat-input"
                        type="text"
                        disabled={isDisabled}
                        value={input}
                        onChange={(event) => setInput(event.target.value)}
                        placeholder="Ask about team reviews..."
                        className="h-11 min-w-0 flex-1 rounded-md border border-line-strong bg-raised px-3 text-base text-fg placeholder:text-faint transition-colors focus:border-brand focus:outline-hidden focus:ring-2 focus:ring-brand/50 disabled:opacity-50 md:h-10"
                      />
                      <Button
                        type="submit"
                        variant="primary"
                        disabled={isDisabled || !input.trim()}
                        aria-label="Send message"
                        className="px-3"
                      >
                        <SendHorizontal className="size-4" aria-hidden="true" />
                      </Button>
                    </form>
                  </div>
                </motion.div>
              </DialogPrimitive.Content>
            </div>
          </DialogPrimitive.Portal>
        ) : null}
      </AnimatePresence>
    </DialogPrimitive.Root>
  );
}
