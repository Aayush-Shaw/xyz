# Tasks

Work one phase at a time. At the end of a phase: run `npx tsc --noEmit`, `npm run lint` and `npm run build`, check the screens at 360px and at desktop width, write a short summary, then wait for the user. Tick the boxes as you go.

Phases 0 to 8 are the interface with mock data. Phases 9 to 11 start only when the user says so.

## Phase 0: Project setup

- [x] Run Step zero from `AGENTS.md`: `npm ls next react react-dom tailwindcss typescript`, read `package.json`, `tsconfig.json`, and check for `tailwind.config.*`. Report the versions to the user and read the official docs for them.
- [x] Remove the create-next-app demo content from `page.tsx` and `globals.css`
- [x] Install `motion`, `lucide-react`, `@radix-ui/react-dialog`
- [x] Add `noUncheckedIndexedAccess` and `noFallthroughCasesInSwitch` to `compilerOptions` in `tsconfig.json` (`strict` and the `@/*` alias are already there). Leave everything else in the file alone.
- [x] Check the ESLint config. If `no-explicit-any` is not already an error through the Next.js TypeScript preset, add that one rule.
- [x] Create the folder structure from `ARCHITECTURE.md` only where files are needed
- [x] Add `.env.example` (empty for now)

Done when: the installed versions were reported to the user, the app builds, and it shows a blank themed page (originally dark).

## Phase 1: Design foundation

- [x] Tokens in `globals.css` from `DESIGN.md`, `color-scheme: dark`, base body styles (originally dark; expanded to light, dark, and system in the Design upgrade phase below)
- [x] Keyframes: `fade-in`. Reduced motion rules.
- [x] `src/lib/motion.ts` with the two springs
- [x] `src/lib/months.ts`, `src/lib/scores.ts`, `src/lib/delay.ts`, `src/hooks/useLoad.ts`
- [x] `src/types/index.ts`

Done when: helpers compile and behave correctly for a December 2026 date, including month boundaries.

## Phase 2: UI components

- [x] Button, Input, Textarea, Select, Badge, Avatar, Switch, Card styles
- [x] Skeleton, EmptyState
- [x] ScoreSelector, ScoreBar
- [x] Dialog (Radix + Motion, sheet on mobile, centered from `md`)
- [x] Toast (provider and hook)

Done when: every component renders correctly at 360px, has a focus ring, and works with the keyboard. Dialog closes with Escape and returns focus.

## Phase 3: Data layer (mock)

- [x] `src/data/users.ts` with the 21 users
- [x] `src/data/seedReviews.ts` following the scenarios in `REQUIREMENTS.md`
- [x] `mockStore.ts`, `errors.ts`, `reviews.ts` with the four async functions wrapped in `withMinDelay`

Done when: each function returns the right data after at least 1 second and `createReview` rejects duplicates with `DuplicateReviewError`.

## Phase 4: Auth and routing

- [x] `session.ts`, `AuthProvider`, `/login` with demo account chips
- [x] `/` redirect, `(app)/layout.tsx` guard, `AppHeader` with logout
- [x] Redirect rules A1 to A6 from `REQUIREMENTS.md`

Done when: login persists across refresh, logout works, and visiting the wrong role's URL redirects. No flash of the wrong screen.

## Phase 5: Manager dashboard

- [x] MonthPicker, ReviewProgress, Pending-only Switch
- [x] EmployeeList with skeleton, rows with status
- [x] ReviewDialog and ReviewForm with validation and character counter
- [x] Read-only view for reviewed employees
- [x] Save flow: duplicate handling, toast, list refresh

Done when: M1 to M9 pass. Reviewing an employee flips their row and the new review shows on the employee's dashboard after a refresh.

## Phase 6: Employee dashboard

- [x] SummaryCard, ReviewTimeline, TimelineItem, TimelineSkeleton
- [x] Empty state for Rohan Gupta
- [x] Two-column layout from `md`

Done when: E1 to E4 pass for several employees.

## Phase 7: AI UI with stubs

- [x] `src/lib/ai/*` stubs with the signatures from `AI_FEATURES.md`
- [x] TrendSummaryCard with skeleton, refresh and cache
- [x] Feedback coach panel and consistency warning in `ReviewForm`
- [x] HrChatSheet with suggestion chips and typing indicator
- [x] Error and retry states for each

Done when: all four features work end to end with stubs, and Sneha Rao's seeded review triggers the mismatch warning.

## Phase 8: Polish and checks

- [ ] Review every screen at 360px, 768px and 1280px
- [ ] Keyboard-only pass through login, review flow and chat
- [ ] Reduced motion pass
- [ ] Check for layout shift on every skeleton to content swap
- [x] Remove unused files, imports and `console.log`
- [x] Re-read `RULES.md` "Never" list against the codebase

Done when: the user signs off on the interface.

## Design upgrade: light theme, fonts, texture

- [x] Part 1: update the docs (`DESIGN.md`, `REQUIREMENTS.md`, `RULES.md`, `ARCHITECTURE.md`, `TASKS.md`, check `AGENTS.md` and `GEMINI.md`), verify contrast, and wait for user approval
- [x] Part 2: CSS color variables for light (`:root`) and dark (`.dark`) themes, contrast-verified light palette, and removal of any hardcoded dark colors or shadows from components
- [x] Part 3: load `Manrope` (headings) and `Inter` (body) via `next/font/google` with `display: "swap"` and map `font-heading` / `font-sans` in `@theme inline`
- [x] Part 4: build theme logic (`theme.ts`, `ThemeProvider.tsx`), inline pre-paint script in `layout.tsx`, and `ThemeSwitch` menu (`Sun`, `Moon`, `Monitor`) in the header (and `/login`) with 44px mobile touch targets
- [x] Part 5: build fixed `BackgroundTexture` component (subtle SVG grain + quiet corner radial glow) above Layer 0 `canvas` and behind content, respecting `prefers-reduced-motion`
- [x] Part 6: verify every screen in both light and dark modes at 360px and desktop (`login`, `manager`, `ReviewForm` / `ReviewDetails`, `employee` timeline, AI cards, dialogs, sheets, toasts, and skeletons), then run `npx tsc --noEmit`, `npm run lint`, and `npm run build`

## Phase 9: Supabase (starts only when the user says so)

Follow `DATABASE.md`.

## Phase 10: Real AI (starts only when the user says so)

Ask which free provider to use, then follow `AI_FEATURES.md`.

## Phase 11: Deploy and documentation (starts only when the user says so)

- [ ] Deploy to Vercel and test both roles on the hosted link
- [ ] README: what it is, how to run it, demo accounts, env variables, folder overview, the intentional 1 second loading delay
- [ ] Technical documentation: architecture, data model, AI design, limitations and what would change for production
- [ ] Short note: why AI was used this way, and what would be improved with more time
- [ ] Run a security pass before submitting
