"use client";

import { useEffect, useId, useRef, useState } from "react";

import { LogOut, Monitor, Moon, Settings, Sun } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { bounce } from "@/lib/motion";
import { useTheme } from "@/lib/theme/ThemeProvider";
import type { ThemeMode } from "@/lib/theme/theme";

type Props = {
  onLogout: () => void;
};

const THEME_OPTIONS: Array<{ value: ThemeMode; label: string; icon: typeof Sun }> = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export function SettingsMenu({ onLogout }: Props) {
  const { theme, setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuId = useId();

  const activeIndex = Math.max(
    0,
    THEME_OPTIONS.findIndex((option) => option.value === theme),
  );

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      if (
        containerRef.current &&
        event.target instanceof Node &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label="Settings"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={() => setIsOpen((prev) => !prev)}
        className="inline-flex size-11 items-center justify-center rounded-full border border-line bg-surface text-fg shadow-float transition-[transform,border-color,background-color] duration-150 hover:border-line-strong hover:bg-raised active:scale-[0.95] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/50 md:size-10"
      >
        <Settings
          className={`size-4 transition-transform duration-200 ${isOpen ? "rotate-45" : "rotate-0"}`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {isOpen ? (
          <motion.div
            id={menuId}
            role="dialog"
            aria-label="Settings"
            initial={{ opacity: 0, scale: 0.9, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0, transition: bounce }}
            exit={{
              opacity: 0,
              scale: 0.94,
              y: -4,
              transition: { duration: 0.14, ease: "easeOut" },
            }}
            className="absolute right-0 top-full z-40 mt-2 w-64 origin-top-right rounded-xl border border-line bg-surface p-2 shadow-float"
          >
            <div className="space-y-2">
              <span className="block px-2 pt-0.5 text-xs font-medium text-muted">
                Theme
              </span>
              <div
                role="radiogroup"
                aria-label="Theme mode"
                className="rounded-lg border border-line bg-subtle p-1"
              >
                <div className="relative grid grid-cols-3">
                  <motion.div
                    aria-hidden="true"
                    initial={false}
                    animate={{ x: `${activeIndex * 100}%` }}
                    transition={bounce}
                    className="pointer-events-none absolute inset-y-0 left-0 w-1/3 rounded-md border border-brand/30 bg-surface shadow-2xs"
                  />
                  {THEME_OPTIONS.map((option) => {
                    const Icon = option.icon;
                    const isSelected = theme === option.value;

                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => setTheme(option.value)}
                        className={`relative z-10 flex min-h-11 flex-col items-center justify-center gap-1 rounded-md px-2 py-1.5 text-xs transition-colors duration-150 active:scale-[0.97] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/50 md:min-h-10 ${
                          isSelected
                            ? "font-medium text-brand-text"
                            : "text-muted hover:text-fg"
                        }`}
                      >
                        <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                        <span>{option.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="my-2 border-t border-line" />

            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onLogout();
              }}
              className="flex min-h-11 w-full items-center gap-2.5 rounded-lg px-2 text-sm font-medium text-fg transition-[transform,background-color] duration-150 hover:bg-subtle active:scale-[0.98] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/50 md:min-h-10"
            >
              <LogOut className="size-4 shrink-0 text-muted" aria-hidden="true" />
              <span>Log out</span>
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
