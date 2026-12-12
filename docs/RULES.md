# Coding rules

Follow these strictly. They exist so the codebase reads like a normal developer wrote it on a normal day: consistent, straightforward, easy to explain in an interview.

## Versions come first

Before applying any rule below, do "Step zero" from `AGENTS.md`: check the installed Next.js, React, Tailwind and TypeScript versions. Write code for those versions using their current official docs. Never use techniques from older versions, such as the Pages Router, `tailwind.config.js` theming on Tailwind v4, `@tailwind` directives, `bg-opacity-*` utilities, synchronous `params`, or `forwardRef` on React 19. If a rule here conflicts with the installed version's docs, follow the docs and tell the user.

## TypeScript

- `strict` is already on in `tsconfig.json`. Also add `noUncheckedIndexedAccess` and `noFallthroughCasesInSwitch` to `compilerOptions`, and fix any errors they cause properly (no casts to silence them).
- Imports from `src` always use the `@/` alias: `import { Button } from "@/components/ui/Button"`. Use `./` only for a file in the same folder. Never write `../../` paths.
- Import order: React and Next, then packages, then `@/` imports, then relative imports. Use `import type` for type-only imports.
- Linting is ESLint 10 flat config with `eslint-config-next`. Keep the config that exists and fix warnings in the code instead of disabling rules. Never add `eslint-disable` comments.
- No `any`, no `@ts-ignore`, no `as unknown as`, no non-null assertions (`!`). Narrow types properly instead.
- Use union types, not enums: `type Role = "manager" | "employee"`.
- Type every function's parameters. Let return types be inferred unless the function is exported from `lib/`, then write them.
- Props are declared with `type Props = { ... }` above the component. Do not use `React.FC`.
- Use `type`, not `interface`, unless extending is really needed.
- Shared domain types live in `src/types/index.ts`. Component-only types stay in the component file.

## Code style (keep it human)

- Plain, specific names: `handleSubmit`, `isLoading`, `selectedMonth`, `pendingEmployees`. Booleans start with `is`, `has` or `can`.
- Named exports for components. Default exports only where Next.js requires them (`page.tsx`, `layout.tsx`).
- One component per file. File names: `PascalCase.tsx` for components, `camelCase.ts` for everything else.
- Keep files under about 150 lines. If a component grows past that, split out a real sub-component, not a "utils" file.
- Comments explain why, never what. No comment above code that is obvious. No section banners, no step numbering, no JSDoc on every function.
- No barrel files (`index.ts` re-exports).
- No premature abstraction. Do not make a helper, hook or wrapper until it is used in at least two places.
- State: `useState`, `useReducer`, `useContext` only. No state libraries, no form libraries, no data fetching libraries.
- Derive values during render. Do not store derived data in state and do not sync it with `useEffect`.
- Use `"use client"` only on files that need it. Every dashboard is a client component because the session and mock data live in the browser.
- Handle errors where they happen and show a message the user can act on. Never swallow an error silently.

## Tailwind

- Style with inline Tailwind utility classes directly on elements. This is the default and expected.
- Write mobile-first: unprefixed classes are for mobile, add `md:` and `lg:` for larger screens.
- Design tokens (colors, shadows, fonts, keyframes) are defined once in `src/app/globals.css` with a light set (`:root`) and a dark set (`.dark`). Components use Tailwind semantic classes (`bg-surface`, `text-fg`, `text-muted`, `text-brand-text`, `bg-brand-strong`, `text-brand-fg`, `border-line`), never raw hex values or theme-conditional branches, so a component never needs to know which theme is active. Remove any hardcoded dark colors or dark-theme shadows from components.
- Both light and dark themes must meet WCAG AA contrast (`>= 4.5:1`) for normal text. Light mode avoids pure white (`#FFFFFF`) as the page background (`#EFEFEC`) and avoids heavy drop shadows. `#3FCF8E` is decorative only (glows, subtle tints) and never used as text on the light background; light-mode green text and primary buttons use the contrast-verified deeper green (`#13734D`, adjusted from `#1F9D6B` for AA) with `#FFFFFF` text on primary buttons.
- Theme switching supports `Light` (`Sun`), `Dark` (`Moon`), and `System` (`Monitor`) with `System` as default, live `prefers-color-scheme` updates, `localStorage` persistence, and a tiny inline `<script>` in the root layout `<head>` to set `.dark` and `color-scheme` before first paint (no `next-themes` without user approval). The header menu must be reachable in one tap on mobile with `>= 44px` touch targets. Keep theme state completely out of Supabase and AI code.
- Load fonts with `next/font/google` in `src/app/layout.tsx` (`Manrope` for headings via `font-heading`, `Inter` for body via `font-sans`), with `display: "swap"` and only needed weights, exposed as CSS variables and mapped in `@theme inline`. No manual font files and no `<link>` tags.
- The subtle SVG grain texture and soft left/right Y-axis-centered half-circle radial glows live in a single `fixed inset-0 pointer-events-none` component (`BackgroundTexture`) placed over the flat `canvas` layer and behind all content; never on cards, inputs, or dialogs. Keep the grain texture static; only the side glows breathe slowly via CSS keyframes, and `prefers-reduced-motion` disables that animation.
- Skeletons and the 1 second minimum loading time stay, and skeleton colors must work clearly in both themes. Check every screen at 360px width in both themes.
- Class order: layout, spacing, sizing, typography, color, border, effects, states. Keep long class strings on one line unless they get unreadable, then break per group.
- Conditional classes use plain template strings with a ternary, and only for small cases:

  ```tsx
  <button className={`h-11 flex-1 rounded-md border text-sm ${isSelected ? "border-brand bg-brand-soft text-brand" : "border-line-strong bg-raised text-muted"}`}>
  ```

  For components with variants (Button, Badge), keep a plain object that maps the variant name to its classes, and look it up:

  ```tsx
  const variantClasses = {
    primary: "bg-brand-strong border-brand/40 text-fg",
    secondary: "bg-raised border-line-strong text-fg",
    ghost: "border-transparent text-muted hover:bg-raised",
  };
  ```

  Do not add a class-name helper package (no `clsx`, no `tailwind-merge`, no `cva`). If a class string needs more than two conditions, split it into a small variable above the `return`.
- No `@apply`.
- Plain CSS is allowed only in `globals.css` for tokens, keyframes and rules Tailwind cannot express. No CSS modules, no styled-components.
- No inline `style={{}}` for things Tailwind can do. Dynamic widths such as a progress bar are the one accepted use.
- Touch targets are at least 44px tall on mobile. Form inputs use 16px text so iOS does not zoom on focus.

## Animation

Pick the simplest tool that works.

**Use CSS (Tailwind transitions, keyframes in `globals.css`) for:** hover and press feedback, color changes, the toggle switch, the skeleton pulse, fade-in of loaded content, progress bar fill, small overshoot on score buttons (use `cubic-bezier(0.34, 1.56, 0.64, 1)`), chat messages appearing, the typing dots.

**Use Motion (`import { motion, AnimatePresence } from "motion/react"`) only for:** dialogs, bottom sheets and toasts, because they need springs and exit animations.

The package is `motion`, not `framer-motion`. Spring settings live in `src/lib/motion.ts` and are reused. No scroll-triggered effects, no parallax, no staggered entrances on every section, no decorative loops. Respect `prefers-reduced-motion` (wrap the app in `<MotionConfig reducedMotion="user">` and disable CSS animations in `globals.css` under the media query).

## Icons

`lucide-react` only. Import icons by name (`import { Sparkles } from "lucide-react"`). Default size `size-4` or `size-5`, stroke width left at default. Icon-only buttons always have an `aria-label`.

## Data and auth

- Components never import mock data directly. They call functions from `src/lib/data/`.
- `localStorage` is touched only in `src/lib/auth/session.ts` and `src/lib/theme/theme.ts` (and `src/lib/data/mockStore.ts` before Phase 9).
- Every data function is `async` and returns plain typed objects, so swapping in Supabase later changes only `src/lib/data/`.
- API keys never appear in client code. Secrets go in `.env.local`, and `.env.example` lists the names with empty values.

## UI copy

- Sentence case everywhere. Plain verbs. Buttons say what happens: "Save review", not "Submit".
- No emojis in the UI or the code. No marketing words ("seamless", "powerful", "unlock", "supercharge").
- Errors say what went wrong and what to do next. They do not apologize.
- Empty states say what is missing and what to do about it.

## Never

- `any`, `@ts-ignore`, `!` assertions, enums, `React.FC`, class components
- New dependencies outside the allowed list in `AGENTS.md`, including class-name helpers (`clsx`, `tailwind-merge`, `cva`)
- Patterns from older Next.js, Tailwind or TypeScript versions than the ones installed
- Adding `postcss`, `@tailwindcss/postcss`, a PostCSS config or a `tailwind.config.*` file, or touching the Tailwind loader rule in `next.config.ts`
- `../../` relative imports, `eslint-disable` comments
- Motion for something CSS can do
- `console.log` left in code
- Lorem ipsum, TODO placeholders, truncated files
- Uppercase tracked-out labels, gradient backgrounds, heavy drop shadows, emojis
- Hardcoded hex colors, hardcoded dark colors/shadows, or `#3FCF8E` text on light backgrounds inside components
- Manual font files, Google Fonts `<link>` tags, or installing `next-themes` without asking the user first
- Real Supabase or AI calls before Phase 9 and Phase 10
- Marking a phase done without running `npx tsc --noEmit`, `npm run lint` and `npm run build`
