"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

import { Check, Monitor, Moon, Sun } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { bounce } from "@/lib/motion";
import { useTheme } from "@/lib/theme/ThemeProvider";
import type { ThemeMode } from "@/lib/theme/theme";

const OPTIONS: Array<{ value: ThemeMode; label: string; icon: typeof Sun }> = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export function ThemeSwitch() {
  const { theme, setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const menuId = useId();

  const currentOption = OPTIONS.find((option) => option.value === theme) ?? OPTIONS[2];
  const ActiveIcon = currentOption ? currentOption.icon : Monitor;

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

  function handleSelect(mode: ThemeMode) {
    setTheme(mode);
    setIsOpen(false);
    triggerRef.current?.focus();
  }

  function handleMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
      return;
    }
    event.preventDefault();
    const activeIndex = itemRefs.current.findIndex((el) => el === document.activeElement);
    const delta = event.key === "ArrowDown" ? 1 : -1;
    const baseIndex = activeIndex === -1 ? 0 : activeIndex;
    const nextIndex = (baseIndex + delta + OPTIONS.length) % OPTIONS.length;
    itemRefs.current[nextIndex]?.focus();
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label={`Theme: ${currentOption?.label ?? "System"}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={() => setIsOpen((prev) => !prev)}
        className="inline-flex size-11 items-center justify-center rounded-full border border-line bg-surface text-fg shadow-float transition-[transform,border-color,background-color] duration-150 hover:border-line-strong hover:bg-raised active:scale-[0.95] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/50 md:size-10"
      >
        <ActiveIcon className="size-4" aria-hidden="true" />
      </button>

      <AnimatePresence>
        {isOpen ? (
          <motion.div
            id={menuId}
            role="menu"
            aria-label="Theme mode"
            onKeyDown={handleMenuKeyDown}
            initial={{ opacity: 0, scale: 0.9, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0, transition: bounce }}
            exit={{
              opacity: 0,
              scale: 0.94,
              y: -4,
              transition: { duration: 0.14, ease: "easeOut" },
            }}
            className="absolute right-0 top-full z-40 mt-2 w-36 origin-top-right rounded-xl border border-line bg-surface p-1.5 shadow-float"
          >
            {OPTIONS.map((option, index) => {
              const Icon = option.icon;
              const isSelected = theme === option.value;

              return (
                <button
                  key={option.value}
                  ref={(el) => {
                    itemRefs.current[index] = el;
                  }}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  onClick={() => handleSelect(option.value)}
                  className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-lg px-2.5 text-sm transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/50 md:min-h-9 ${
                    isSelected
                      ? "bg-brand-soft font-medium text-brand-text"
                      : "text-fg hover:bg-subtle"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    <span>{option.label}</span>
                  </span>
                  {isSelected ? <Check className="size-3.5 shrink-0" aria-hidden="true" /> : null}
                </button>
              );
            })}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
