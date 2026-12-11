"use client";

import type { ReactNode } from "react";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { useIsDesktop } from "@/hooks/useIsDesktop";
import { bounce, soft } from "@/lib/motion";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
};

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
}: Props) {
  const isDesktop = useIsDesktop();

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

            <div className="pointer-events-none fixed inset-0 z-50 flex items-end md:items-center md:justify-center md:p-4">
              <DialogPrimitive.Content asChild forceMount>
                <motion.div
                  initial={
                    isDesktop
                      ? { opacity: 0, scale: 0.92, y: 8 }
                      : { y: "100%" }
                  }
                  animate={
                    isDesktop
                      ? { opacity: 1, scale: 1, y: 0, transition: bounce }
                      : { y: 0, transition: soft }
                  }
                  exit={
                    isDesktop
                      ? {
                          opacity: 0,
                          scale: 0.96,
                          transition: { duration: 0.15 },
                        }
                      : {
                          y: "100%",
                          transition: { duration: 0.2, ease: "easeIn" },
                        }
                  }
                  className="pointer-events-auto max-h-[90dvh] w-full overflow-y-auto rounded-t-2xl border border-b-0 border-line bg-surface p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-float focus-visible:outline-hidden md:max-h-[85dvh] md:max-w-lg md:rounded-xl md:border-b md:p-6"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <DialogPrimitive.Title className="font-heading text-base font-semibold tracking-tight text-fg">
                        {title}
                      </DialogPrimitive.Title>
                      {description ? (
                        <DialogPrimitive.Description className="mt-0.5 text-sm text-muted">
                          {description}
                        </DialogPrimitive.Description>
                      ) : null}
                    </div>
                    <DialogPrimitive.Close asChild>
                      <button
                        type="button"
                        aria-label="Close"
                        className="-mr-1 -mt-1 inline-flex size-11 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-subtle hover:text-fg focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/50 md:size-9"
                      >
                        <X className="size-4" aria-hidden="true" />
                      </button>
                    </DialogPrimitive.Close>
                  </div>

                  <div className="mt-4">{children}</div>
                </motion.div>
              </DialogPrimitive.Content>
            </div>
          </DialogPrimitive.Portal>
        ) : null}
      </AnimatePresence>
    </DialogPrimitive.Root>
  );
}
