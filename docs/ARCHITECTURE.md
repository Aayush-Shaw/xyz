# Architecture

## Versions

Do "Step zero" from `AGENTS.md` first: run `npm ls next react react-dom tailwindcss typescript` and follow what is installed, using the official docs for those versions. At the time of writing the latest releases were Next.js 16.5, Tailwind CSS v4.x and TypeScript 6.0, but the installed versions decide.

- Next.js: App Router, `src/` directory, TypeScript. Use the current conventions for the installed version (async `params`, current file conventions, current config file format).
- Tailwind: this project is on v4.3.3 with `@tailwindcss/turbopack`. `src/app/globals.css` starts with `@import "tailwindcss";`, tokens go in an `@theme` block, and there is no `tailwind.config` file and no PostCSS config. The Tailwind loader rule in `next.config.ts` must stay as it is. Only if the installed version were v3 would you extend `theme.colors` in `tailwind.config.ts` instead.
- TypeScript: installed is 5.x. Keep the generated `tsconfig.json` and add only the two flags from `RULES.md` (`noUncheckedIndexedAccess`, `noFallthroughCasesInSwitch`). `strict` is already on.
- Import alias: `@/*` points to `./src/*` (set in `tsconfig.json`). All imports from `src` use it, for example `import { Button } from "@/components/ui/Button"`. See `RULES.md`.
- Fonts: `Manrope` (headings, weights `500`, `600`, `700`, `--font-manrope` mapped to `font-heading`) and `Inter` (body and smaller text, weights `400`, `500`, `600`, `--font-inter` mapped to `font-sans`), loaded via `next/font/google` in `src/app/layout.tsx` with `display: "swap"`. No manual font files and no `<link>` tags.

## Folder structure

```
src/
  app/
    layout.tsx              root layout, Manrope & Inter fonts, inline theme init script, BackgroundTexture, providers
    icon.svg                app favicon / title icon (folded emerald X mark)
    globals.css             light (:root) & dark (.dark) CSS variables, @theme inline tokens, keyframes, base styles
    page.tsx                redirects to /login or the user's dashboard
    login/
      page.tsx
    (app)/                  logged-in area
      layout.tsx            auth guard + header
      manager/
        page.tsx
      employee/
        page.tsx
    api/
      ai/
        consistency-check/
          route.ts
        feedback-coach/
          route.ts
        growth-plan/
          route.ts
        hr-assistant/
          route.ts
        trend-summary/
          route.ts
    not-found.tsx
  components/
    ui/                     Button, Input, Select, Textarea, Badge, Avatar, Switch,
                            Skeleton, ScoreSelector, ScoreBar, Dialog, Toast, EmptyState
    layout/                 AppHeader, BrandLogo, SettingsMenu, ThemeSwitch, BackgroundTexture
    manager/                EmployeeRow, EmployeeList, EmployeeListSkeleton,
                            MonthPicker, ReviewProgress, ReviewDialog, ReviewForm,
                            ReviewDetails, HrChatSheet
    employee/               SummaryCard, ReviewTimeline, TimelineItem,
                            TimelineSkeleton, TrendSummaryCard,
                            GrowthPlanCard, GrowthPlanFocusItem
  data/
    users.ts                hardcoded users (the source of truth for login)
    seedReviews.ts          builds mock reviews relative to today
  lib/
    auth/
      AuthProvider.tsx      context: user, login, logout, isReady
      session.ts            read/write the session in localStorage
    theme/
      ThemeProvider.tsx     context: theme ("light" | "dark" | "system"), resolvedTheme, setTheme, live OS listener
      theme.ts              ThemeMode type, localStorage helpers, inline pre-paint init script
    data/
      reviews.ts            async review functions (the only place that will change for Supabase)
      mockStore.ts          in-browser store used until Phase 9
      errors.ts             DuplicateReviewError
    ai/
      gemini.ts             server-only Gemini REST client
      fetchAi.ts            client fetch helper
      trendSummary.ts
      growthPlan.ts
      feedbackCoach.ts
      consistencyCheck.ts
      hrAssistant.ts
    months.ts               month helpers
    delay.ts                MIN_LOADING_MS and withMinDelay
    motion.ts               shared spring settings
    scores.ts               averageScore, scoreColor helpers
  hooks/
    useLoad.ts
  types/
    index.ts
```

Add files only when needed. Do not create empty folders or placeholder files.

## Types (`src/types/index.ts`)

```ts
export type Role = "manager" | "employee";

export type Score = 1 | 2 | 3 | 4 | 5;

export type User = {
  id: number;
  name: string;
  username: string;
  password: string;
  role: Role;
};

export type Review = {
  id: number;
  employeeId: number;
  managerId: number;
  reviewMonth: string; // "YYYY-MM-01"
  outputQuality: Score;
  attendance: Score;
  teamwork: Score;
  comment: string;
  createdAt: string; // ISO timestamp
};

export type NewReview = Omit<Review, "id" | "createdAt">;

export type GrowthPriority = "high" | "medium" | "maintain";

export type GrowthFocusArea = {
  dimension: "Output quality" | "Attendance" | "Teamwork" | "Consistency";
  priority: GrowthPriority;
  evidence: string;
  goal: string;
  actions: string[];
  successMeasure: string;
};

export type GrowthPlan = {
  overallGoal: string;
  strength: string;
  focusAreas: GrowthFocusArea[];
  nextStep: string;
  isLimitedHistory: boolean;
};
```

Passwords sit in the client because the brief allows hardcoded login. Mention this in the final documentation.

## Theming, fonts, and background layer

- **Theme state (`src/lib/theme/`):** `theme.ts` defines `ThemeMode` (`"light" | "dark" | "system"`), reads/writes `localStorage` key `xyz-tech-theme` (defaulting to `"system"`), and exports `THEME_INIT_SCRIPT` so `src/app/layout.tsx` injects a tiny inline `<script>` in `<head>` to set `.dark` and `color-scheme` on `<html>` before first paint (with `suppressHydrationWarning` on `<html>`). `ThemeProvider.tsx` manages live updates from `window.matchMedia("(prefers-color-scheme: dark)")` when mode is `"system"`. Theme state stays strictly in the client UI layer and never touches Supabase or AI code.
- **Header & settings menu (`src/components/layout/AppHeader.tsx`, `SettingsMenu.tsx`, `ThemeSwitch.tsx`):** `AppHeader` renders two floating pill navbars: left brand pill (logo + `XYZ Tech`) and right pill pair (account holder name + `Avatar`, plus a circular `Settings` pill opening `SettingsMenu` with Theme Toggle and Log out). `ThemeSwitch` remains in the top-right corner of `/login` as a circular pill. All controls meet the 44px mobile touch target.
- **Fonts (`src/app/layout.tsx` + `src/app/globals.css`):** `Manrope` and `Inter` are loaded via `next/font/google` (`display: "swap"`), attached to `<html>` via `--font-manrope` and `--font-inter`, and mapped in `@theme inline` as `--font-heading` and `--font-sans`.
- **Background layer (`src/components/layout/BackgroundTexture.tsx`):** rendered once in `src/app/layout.tsx` at `fixed inset-0 z-0 pointer-events-none` above `body`'s flat `bg-canvas` (Layer 0) and behind page content (`relative z-10`). Page and layout wrappers stay transparent so the fixed SVG grain texture and corner radial glow remain visible behind cards, without ever painting onto cards, inputs, or dialogs.

## Routing and auth

- `/` reads the session and redirects: no session goes to `/login`, manager to `/manager`, employee to `/employee`.
- `/login` redirects away if a session already exists.
- `(app)/layout.tsx` is a client component. It waits for `isReady`, then:
  - no user: `router.replace("/login")`
  - user on the wrong role's page: redirect to their own dashboard
  - while not ready, render a full-page skeleton (never a flash of the wrong screen)
- The session is `{ userId: number }` stored in `localStorage` under `xyz-tech-session`. It is read in a `useEffect` on mount. `AuthProvider` exposes `user`, `isReady`, `login(username, password)` and `logout()`.
- `login` checks the hardcoded list synchronously. It does not use the 1 second loading delay.
- Do not use Next.js middleware or proxy for this. A localStorage session cannot be read on the server.

## Data layer

Components call these functions and never touch the store. All of them are async.

```ts
// src/lib/data/reviews.ts
getAllReviews(): Promise<Review[]>
getReviewsForEmployee(employeeId: number): Promise<Review[]>   // newest first
getReviewsForMonth(month: string): Promise<Review[]>
createReview(input: NewReview): Promise<Review>                // throws DuplicateReviewError
```

Users are not async. `src/data/users.ts` exports `users`, `getEmployees()`, `getUserById(id)` and `findUser(username, password)`. Users stay hardcoded in code even after Supabase is connected. The database `users` table is seeded with the same ids so foreign keys work.

### Mock store (until Phase 9)

`mockStore.ts` keeps the reviews in a module variable. On first use it loads from `localStorage` key `xyz-tech-mock-reviews`, and falls back to `seedReviews()` when empty. Every `createReview` writes back to `localStorage`, so reviews survive a refresh during development. Guard every access with `typeof window !== "undefined"`.

### Minimum loading time

`src/lib/delay.ts`:

```ts
export const MIN_LOADING_MS = 1000;
export async function withMinDelay<T>(work: Promise<T>, ms = MIN_LOADING_MS): Promise<T>
```

It waits for both the real work and the timer, then returns the result. Every data function in `lib/data/reviews.ts` wraps its work in `withMinDelay`. This stays after Supabase is connected, on purpose, so the skeletons are visible. Say so in the README.

### `useLoad` hook

```ts
function useLoad<T>(load: () => Promise<T>): {
  data: T | null;
  isLoading: boolean;
  error: string | null;
  reload: () => void;
}
```

Callers pass a function wrapped in `useCallback` so the dependency is stable. The hook sets `isLoading` on start, stores data or an error message, and ignores results from stale calls (use a cancelled flag in the effect cleanup). This is the only data-fetching hook in the project.

## Month helpers (`src/lib/months.ts`)

- `currentMonth(): string` returns this month as `YYYY-MM-01`
- `lastTwelveMonths(): string[]` returns current month first, going back 12 months
- `formatMonth(month: string): string` returns "December 2026" using `Intl.DateTimeFormat`, no date library
- Always build dates from year and month numbers. Never parse `YYYY-MM-01` as a UTC date and show it in local time, it can shift to the previous month.

## Score helpers (`src/lib/scores.ts`)

- `averageScore(review: Review): number` returns the mean of the three scores rounded to one decimal
- `scoreTone(score: number): "danger" | "warn" | "brand"` returns danger for below 3, warn for 3 up to below 4, brand for 4 and above (used for both whole scores and averages)

## State flow for the manager dashboard

`ManagerPage` owns `selectedMonth`, `showPendingOnly` and the selected employee. It loads employees (sync) and reviews for the month (`useLoad`). The review status per employee is derived during render from the loaded reviews. After `createReview` succeeds, call `reload()` and show a toast. Do not copy reviews into separate state.

## Swapping to Supabase (Phase 9)

Only `src/lib/data/reviews.ts` and `mockStore.ts` change (the store is deleted). Components, types, hooks and tests of behavior stay the same. See `DATABASE.md`.

## Environment

`.env.local` is git-ignored. `.env.example` is committed with empty values for each variable that exists. Variables are added only when Phase 9 and Phase 10 start.
