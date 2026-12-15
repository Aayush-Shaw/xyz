# AI features

The assignment judges whether AI adds real value or is decoration. Each feature below sits inside a moment where a manager or employee would otherwise struggle, and each one has a clear input and output.

All five AI features call Next.js Route Handlers at `src/app/api/ai/<feature>/route.ts`, backed by Google Gemini via `src/lib/ai/gemini.ts`. The `src/lib/ai/*.ts` modules wrap `fetchAi.ts` (`postAiJson`), which attaches the signed-in user's Supabase `access_token` in `Authorization: Bearer <token>`.

## Shared rules

- Every AI function is `async`, takes plain typed data, and returns plain typed data.
- Every AI call shows a skeleton or typing indicator while waiting and a retry button on failure.
- Buttons that trigger an AI call are disabled while it runs, to protect free-tier rate limits.
- The UI never states AI output as fact. Label it with the AI marker from `DESIGN.md`.
- Every route handler verifies the Bearer token via `supabase.auth.getUser(token)` (401 if invalid), enforces a per-user in-memory rate limit (429 if exceeded), validates request payloads strictly, uses Gemini `systemInstruction` + XML data delimiters to mitigate prompt injection, and never returns raw Gemini errors or stack traces.

## AI-1. Trend summary (employee dashboard)

**Problem:** scores in a timeline are hard to read as a story.
**Where:** `TrendSummaryCard`, in the summary/insights column (below Personal Growth Plan).
**Behavior:** loads once after the reviews load, shows 2 to 3 plain, factual sentences summarizing the last 3 months: what the employee worked on, which scores improved, declined, or stayed steady, and current standing. Does not include improvement plans, goals, action steps, or coaching advice (those belong in AI-5). A small "Refresh" icon button regenerates it. If there are fewer than 2 reviews, show "A summary appears after your second review." and make no AI call.
**Auth:** signed-in user; employees can only generate summaries for their own account (the server verifies `employeeName` matches the signed-in employee and loads their own recent reviews directly from Supabase via RLS).

```ts
// src/lib/ai/trendSummary.ts
export async function summarizeTrend(employeeName: string, reviews: Review[]): Promise<string>
```

Cached in memory by `employeeId + latest review id` via `useCachedAi` (cleared on logout) so reopening the page does not call the API again.

## AI-2. Feedback coach (manager review form)

**Problem:** managers write vague comments like "good work".
**Where:** `ReviewForm`, an "Improve with AI" button under the comment field. Enabled when the comment has at least 10 characters.
**Behavior:** shows a suggestion panel with a rewritten, more specific comment and up to 3 short tips ("Mention a concrete example", "Say what to do next month"). Two buttons: "Use this comment" replaces the textarea text, "Dismiss" closes the panel. The manager's original text is never changed without a click.
**Auth:** requires `manager` role (`403` otherwise).

```ts
// src/lib/ai/feedbackCoach.ts
export type FeedbackCoachInput = {
  employeeName: string;
  outputQuality: Score | null;
  attendance: Score | null;
  teamwork: Score | null;
  comment: string;
};
export type FeedbackCoachResult = { improved: string; tips: string[] };
export async function improveFeedback(input: FeedbackCoachInput): Promise<FeedbackCoachResult>
```

## AI-3. Score vs comment check (manager review form)

**Problem:** the numbers say one thing and the written feedback says another.
**Where:** `ReviewForm`. Runs when the manager taps "Save review", after the form is valid and before saving.
**Behavior:** if the check finds a mismatch, show an inline warning card above the buttons with a one-sentence explanation, for example "Teamwork is 5 but the comment mentions poor communication." Two buttons: "Edit review" and "Save anyway". If consistent, save directly. If the check itself fails, save directly without blocking the manager.
**Auth:** requires `manager` role (`403` otherwise).

```ts
// src/lib/ai/consistencyCheck.ts
export type ConsistencyInput = {
  outputQuality: Score;
  attendance: Score;
  teamwork: Score;
  comment: string;
};
export type ConsistencyResult = { isConsistent: boolean; message: string | null };
export async function checkConsistency(input: ConsistencyInput): Promise<ConsistencyResult>
```

The seed data includes one review (Sneha Rao, last month) that is a deliberate mismatch for demos.

## AI-4. HR chat (manager only)

**Problem:** answering "who hasn't been reviewed" or "who is struggling" means scanning the whole dashboard.
**Where:** a floating "Ask" button on the manager dashboard opens `HrChatSheet`.
**Behavior:** a simple chat. Suggested question chips above the input:
- "Who hasn't been reviewed this month?"
- "Who has the lowest scores?"
- "Who improved the most?"

Messages are kept in component state for the session only. While waiting, show the typing dots. Facts (pending names, averages, improvers, declines) are computed deterministically in `hrAssistant.ts` first, strictly validated on the server, and phrased by Gemini.
**Auth:** requires `manager` role (`403` otherwise).

```ts
// src/lib/ai/hrAssistant.ts
export type HrContext = { employees: User[]; reviews: Review[]; month: string };
export async function askHrAssistant(question: string, context: HrContext): Promise<string>
```

## AI-5. Personalized growth plan (employee dashboard)

**Problem:** a summary tells an employee how they scored, not what to work on next or how to improve before the next review.
**Where:** `GrowthPlanCard`, directly below `SummaryCard` on mobile and in the secondary column on desktop, kept visually separate from `TrendSummaryCard`.
**Behavior:** uses the employee's latest up to 3 reviews (or 1–2 if fewer exist) with score averages and deltas computed in TypeScript first. Displays:
- **Overall goal:** one clear sentence on what to focus on next.
- **What's going well:** one strength grounded in recent reviews with encouragement to maintain it.
- **Focus priorities (`1–2` areas):** priority badge (`high`, `medium`, or `maintain`), factual evidence from scores and manager comments, a concrete goal, `2–3` practical daily action steps, and an observable measure for the next monthly review. For employees who are already strong across all dimensions without issues in comments, uses `Consistency` (`maintain`) rather than inventing weaknesses.
- **Next step:** one simple action to start immediately.
- **Limited history / empty / error states:** if 0 reviews exist, makes no AI call and shows `"Your personal growth plan becomes available after your first monthly review."` With 1 review, displays a clear notice that guidance is based on a single check-in. Shows a structured skeleton while loading (respecting the `1000ms` minimum loading time), disables the refresh icon button while running, and shows `"Couldn't generate this. Try again."` with a retry button on error without blocking the review timeline.
**Auth:** signed-in user; employees can only generate plans for their own account (server verifies `employeeName` matches the signed-in employee and fetches their own reviews directly from Supabase via RLS).

```ts
// src/lib/ai/growthPlan.ts
export async function generateGrowthPlan(employeeName: string, reviews: Review[]): Promise<GrowthPlan>
```

Cached in memory by `employeeId + latest review id` via `useCachedAi` (cleared on logout). Route handler: `src/app/api/ai/growth-plan/route.ts`.

## Implementation notes and known limitations

1. **Server only.** Calls go through Next.js route handlers at `src/app/api/ai/<feature>/route.ts`. `GEMINI_API_KEY` lives in `.env.local` and is never sent to the browser.
2. **Structured output.** Gemini is invoked with `responseMimeType: "application/json"` and `responseSchema`, validated on the server before returning and re-validated on the client.
3. **Do not let the model count.** Score averages, deltas, pending lists, and rankings are computed in TypeScript before calling Gemini.
4. **Fail soft.** A failed AI call never blocks saving a review or viewing history.
5. **Known limitations:**
   - Rate limiting uses a per-user in-memory counter (`20` requests/minute) inside `src/lib/ai/gemini.ts`, which resets on serverless cold starts and is per instance.
   - No Content-Security-Policy (CSP) header is configured because the pre-paint theme switcher injects a static inline `<script>` in `src/app/layout.tsx`.

## Material for the submission note

Each AI feature removes a specific friction (vague feedback, mismatched scores, unreadable trends, unclear next-month development steps, slow answers to HR questions) while keeping the human in control (suggestions need a click, growth plans are presented as guidance), and TypeScript does the counting while Gemini handles wording. Next steps with more time: durable distributed rate limiting (e.g. Redis/KV), tone and bias checks on comments, per-team insights, and automated prompt evaluation.
