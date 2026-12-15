# Architecture

## Versions

Do "Step zero" from `AGENTS.md` first: run `npm ls next react react-dom tailwindcss typescript` and follow what is installed, using the official docs for those versions. At the time of writing the latest releases were Next.js 16.5, Tailwind CSS v4.x and TypeScript 6.0, but the installed versions decide.

- Next.js: App Router, `src/` directory, TypeScript. Use the current conventions for the installed version (async `params`, current file conventions, current config file format).
- Tailwind: this project is on v4.3.3 with `@tailwindcss/turbopack`. `src/app/globals.css` starts with `@import "tailwindcss";`, tokens go in an `@theme` block, and there is no `tailwind.config` file and no PostCSS config. The Tailwind loader rule in `next.config.ts` must stay as it is.
- TypeScript: installed is 5.x. Keep the generated `tsconfig.json` and add only the two flags from `RULES.md` (`noUncheckedIndexedAccess`, `noFallthroughCasesInSwitch`). `strict` is already on.
- Import alias: `@/*` points to `./src/*` (set in `tsconfig.json`). All imports from `src` use it, for example `import { Button } from "@/components/ui/Button"`. See `RULES.md`.
- Fonts: `Manrope` (headings, weights `500`, `600`, `700`, `--font-manrope` mapped to `font-heading`) and `Inter` (body and smaller text, weights `400`, `500`, `600`, `--font-sans` mapped to `font-sans`), loaded via `next/font/google` in `src/app/layout.tsx` with `display: "swap"`. No manual font files and no `<link>` tags.

## Folder structure

```
scripts/
  create-auth-users.ts      seeds Supabase Auth accounts using SUPABASE_SERVICE_ROLE_KEY
supabase/
  seed.sql                  demo monthly reviews relative to current_date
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
                            Skeleton, ScoreSelector, ScoreBar, Dialog, Toast, EmptyState, Card
    layout/                 AppHeader, BrandLogo, SettingsMenu, ThemeSwitch, BackgroundTexture
    manager/                EmployeeRow, EmployeeList, EmployeeListSkeleton,
                            MonthPicker, ReviewProgress, ReviewDialog, ReviewForm,
                            ReviewDetails, ConsistencyWarning, FeedbackCoachPanel,
                            HrChatSheet, HrChatMessageList
    employee/               SummaryCard, ReviewTimeline, TimelineItem,
                            TimelineSkeleton, TrendSummaryCard,
                            GrowthPlanCard, GrowthPlanFocusItem
  data/
    users.ts                team roster (ids, names, usernames, roles; no passwords)
  lib/
    auth/
      AuthProvider.tsx      context: user, login, logout, isReady (Supabase Auth)
    theme/
      ThemeProvider.tsx     context: theme ("light" | "dark" | "system"), resolvedTheme, setTheme, live OS listener
      theme.ts              ThemeMode type, localStorage helpers, inline pre-paint init script
      themeOptions.ts       shared theme option icons and labels
    data/
      reviews.ts            async Supabase review queries (RLS-enforced)
      errors.ts             DuplicateReviewError
    ai/
      gemini.ts             server-only Gemini REST client, Bearer auth, rate limiter, payload helpers
      fetchAi.ts            client fetch helper sending Supabase Bearer access_token
      trendSummary.ts
      growthPlan.ts
      feedbackCoach.ts
      consistencyCheck.ts
      hrAssistant.ts
    supabase.ts             Supabase client singleton and Database type
    months.ts               month helpers
    delay.ts                MIN_LOADING_MS and withMinDelay
    motion.ts               shared spring settings
    scores.ts               averageScore, scoreTone, scoreTextClasses helpers
  hooks/
    useLoad.ts
    useCachedAi.ts
    useDismiss.ts
    useIsDesktop.ts
  types/
    index.ts
```

## Types (`src/types/index.ts`)

```ts
export type Role = "manager" | "employee";

export type Score = 1 | 2 | 3 | 4 | 5;

export type User = {
  id: number;
  name: string;
  username: string;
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

## Theming, fonts, and background layer

- **Theme state (`src/lib/theme/`):** `theme.ts` defines `ThemeMode` (`"light" | "dark" | "system"`), reads/writes `localStorage` key `xyz-tech-theme` (defaulting to `"system"`), and exports `THEME_INIT_SCRIPT` so `src/app/layout.tsx` injects a tiny inline `<script>` in `<head>` to set `.dark` and `color-scheme` on `<html>` before first paint (with `suppressHydrationWarning` on `<html>`). `ThemeProvider.tsx` manages live updates from `window.matchMedia("(prefers-color-scheme: dark)")` when mode is `"system"`. Theme state stays strictly in the client UI layer and never touches Supabase or AI code.
- **Header & settings menu (`src/components/layout/AppHeader.tsx`, `SettingsMenu.tsx`, `ThemeSwitch.tsx`):** `AppHeader` renders two floating pill navbars: left brand pill (`BrandLogo` + `XYZ Tech`) and right pill pair (account holder name + `Avatar`, plus a circular `Settings` pill opening `SettingsMenu` with Theme Toggle and Log out). `ThemeSwitch` remains in the top-right corner of `/login` as a circular pill. All controls meet the 44px mobile touch target.
- **Fonts (`src/app/layout.tsx` + `src/app/globals.css`):** `Manrope` and `Inter` are loaded via `next/font/google` (`display: "swap"`), attached to `<html>` via `--font-manrope` and `--font-inter`, and mapped in `@theme inline` as `--font-heading` and `--font-sans`.
- **Background layer (`src/components/layout/BackgroundTexture.tsx`):** rendered once in `src/app/layout.tsx` at `fixed inset-0 z-0 pointer-events-none` above `body`'s flat `bg-canvas` (Layer 0) and behind page content (`relative z-10`). `Card` uses a translucent glass surface (`bg-transparent backdrop-blur-xs`) so the background layer shows softly behind cards without painting onto inputs, dialogs, sheets, or toasts.

## Routing and auth

- `/` reads the Supabase Auth session and redirects: no session goes to `/login`, manager to `/manager`, employee to `/employee`.
- `/login` signs in via `supabase.auth.signInWithPassword({ email, password })` and redirects away if a session already exists. Demo autofill chips are included only for Ravi and Priya as constants in `src/app/login/page.tsx`.
- `(app)/layout.tsx` is a client component. It waits for `isReady`, then:
  - no user: `router.replace("/login")`
  - user on the wrong role's page: redirect to their own dashboard
  - while not ready, render a full-page skeleton (never a flash of the wrong screen)
- `AuthProvider` listens to `supabase.auth.onAuthStateChange`, initializes via `supabase.auth.getSession()`, and maps the authenticated email via `getUserByEmail(email)` in `src/data/users.ts`. `logout()` signs out of Supabase and clears cached AI results via `clearCachedAi()`.
- AI API route handlers (`/api/ai/*`) do not trust client state: `fetchAi.ts` attaches `Authorization: Bearer <access_token>` and each route verifies the token with `supabase.auth.getUser(token)`, checks `app_metadata` and role/ownership rules, and enforces an in-memory per-user rate limit.

## Data layer

Components call these functions and never query Supabase directly. All of them are async and enforce Supabase RLS on the database side.

```ts
// src/lib/data/reviews.ts
getAllReviews(): Promise<Review[]>
getReviewsForEmployee(employeeId: number): Promise<Review[]>   // newest first
getReviewsForMonth(month: string): Promise<Review[]>
createReview(input: NewReview): Promise<Review>                // throws DuplicateReviewError on Postgres 23505
```

Team metadata is static in `src/data/users.ts`, exporting `users`, `getEmployees()`, `getUserById(id)`, `getUserEmail(username)`, and `getUserByEmail(email)` with no passwords.

### Minimum loading time

`src/lib/delay.ts`:

```ts
export const MIN_LOADING_MS = 1000;
export async function withMinDelay<T>(work: Promise<T>, ms = MIN_LOADING_MS): Promise<T>
```

It waits for both the real work and the timer, then returns the result. Every data function in `src/lib/data/reviews.ts` wraps its work in `withMinDelay` so skeleton loading states stay visible.

### Hooks

- `useLoad<T>(load)` (`src/hooks/useLoad.ts`): async loader with cancellation and `reload()`.
- `useCachedAi<T>(cache, cacheKey, load)` (`src/hooks/useCachedAi.ts`): in-memory AI response caching cleared on sign-out.
- `useDismiss(...)` (`src/hooks/useDismiss.ts`): outside-pointerdown and Escape dismissal for header popovers.
- `useIsDesktop()` (`src/hooks/useIsDesktop.ts`): matches `(min-width: 768px)` via `useSyncExternalStore`.

## Month helpers (`src/lib/months.ts`)

- `currentMonth(): string` returns this month as `YYYY-MM-01`
- `lastTwelveMonths(): string[]` returns current month first, going back 12 months
- `formatMonth(month: string): string` returns "December 2026" using `Intl.DateTimeFormat`, no date library
- Always build dates from year and month numbers. Never parse `YYYY-MM-01` as a UTC date and show it in local time, it can shift to the previous month.

## Score helpers (`src/lib/scores.ts`)

- `averageScore(review: Review): number` returns the mean of the three scores rounded to one decimal
- `scoreTone(score: number): "danger" | "warn" | "brand"` returns danger for below 3, warn for 3 up to below 4, brand for 4 and above
- `scoreTextClasses` maps each `ScoreTone` to its semantic Tailwind text color class

## State flow for the manager dashboard

`ManagerPage` owns `selectedMonth`, `showPendingOnly` and the selected employee. It loads employees (sync) and reviews for the month (`useLoad`). The review status per employee is derived during render from the loaded reviews. After `createReview` succeeds, call `reload()` and show a toast. Do not copy reviews into separate state.

## Environment and known limitations

- `.env.local` is git-ignored. `.env.example` lists `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, and `GEMINI_MODEL` with empty values.
- **Known limitations:**
  - `/api/ai/*` per-user rate limiting is in-memory and resets on serverless cold starts / per instance.
  - No Content-Security-Policy (CSP) header is configured because `src/app/layout.tsx` uses a static inline `<script>` (`THEME_INIT_SCRIPT`) in `<head>`.
