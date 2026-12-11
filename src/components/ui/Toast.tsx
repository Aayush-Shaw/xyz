"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";

import { AlertCircle, CheckCircle2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { bounce } from "@/lib/motion";

type ToastTone = "success" | "error";

type ToastItem = {
  id: number;
  message: string;
  tone: ToastTone;
};

type ToastContextValue = {
  showToast: (message: string, tone?: ToastTone) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastItem | null>(null);
  const timerRef = useRef<number | null>(null);
  const nextIdRef = useRef(0);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const showToast = useCallback(
    (message: string, tone: ToastTone = "success") => {
      clearTimer();
      nextIdRef.current += 1;
      const id = nextIdRef.current;
      setToast({ id, message, tone });

      timerRef.current = window.setTimeout(() => {
        setToast((current) => (current?.id === id ? null : current));
        timerRef.current = null;
      }, 3000);
    },
    [clearTimer],
  );

  useEffect(() => {
    return () => clearTimer();
  }, [clearTimer]);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4 pb-[env(safe-area-inset-bottom)]"
      >
        <AnimatePresence>
          {toast ? (
            <motion.div
              key={toast.id}
              role="status"
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1, transition: bounce }}
              exit={{
                opacity: 0,
                y: 8,
                scale: 0.96,
                transition: { duration: 0.15 },
              }}
              className="pointer-events-auto flex max-w-sm items-center gap-2.5 rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-fg shadow-float"
            >
              {toast.tone === "success" ? (
                <CheckCircle2 className="size-4 shrink-0 text-brand" aria-hidden="true" />
              ) : (
                <AlertCircle className="size-4 shrink-0 text-danger" aria-hidden="true" />
              )}
              <span>{toast.message}</span>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </ToastContext>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}
