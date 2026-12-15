# Database (Supabase Postgres & Auth)

The app uses Supabase Postgres for `users` and `reviews`, Supabase Auth for email/password login (`<username>@xyztech.com`), and Row Level Security (RLS) so employees can read only their own reviews and only managers can read all reviews or insert new reviews.

## Schema and RLS model

The live Supabase project stores:

- `public.users`: `id`, `name`, `username`, `role` (`'manager' | 'employee'`) — **no `password` column** (passwords live exclusively in Supabase Auth).
- `public.reviews`: `id`, `employee_id` (`references users(id)`), `manager_id` (`references users(id)`), `review_month` (`date`), `output_quality` (`smallint 1..5`), `attendance` (`smallint 1..5`), `teamwork` (`smallint 1..5`), `comment` (`text`), `created_at` (`timestamptz`), `updated_at` (`timestamptz`), `unique (employee_id, review_month)`.
- **Row Level Security:** enabled on both `public.users` and `public.reviews`.
- **Role permissions:** `anon` has no table access (`REVOKE ALL` from `anon`). `authenticated` access is gated by RLS policies:
  - `is_manager()` checks the server-controlled JWT claim (`app_metadata.role = 'manager'`), not user-editable `user_metadata`, with an explicit safe `search_path`.
  - Employees can `SELECT` only `reviews` rows matching their own `app_metadata.user_id`.
  - Managers can `SELECT` all `reviews` and `INSERT` new `reviews`. No `UPDATE` or `DELETE` policies are enabled.

## Column to field mapping

| Database | TypeScript (`Review`) |
|---|---|
| `id` | `id` |
| `employee_id` | `employeeId` |
| `manager_id` | `managerId` |
| `review_month` | `reviewMonth` (`YYYY-MM-01`) |
| `output_quality` | `outputQuality` |
| `attendance` | `attendance` |
| `teamwork` | `teamwork` |
| `comment` | `comment` |
| `created_at` | `createdAt` |
| `updated_at` | not used (no editing in this version) |

Snake_case to camelCase conversion lives in `toReview` inside `src/lib/data/reviews.ts`, and Postgres unique violation `23505` maps to `DuplicateReviewError`. Every query stays wrapped in `withMinDelay` (`1000ms` minimum loading time).

## Seeding and Auth user provisioning

- **Demo reviews:** `supabase/seed.sql` seeds monthly check-in history relative to `current_date` (runnable in the Supabase SQL Editor; assumes `public.users` IDs `1..21` exist).
- **Supabase Auth accounts:** `scripts/create-auth-users.ts` uses `SUPABASE_SERVICE_ROLE_KEY` (server/CLI only, never exposed to client code) to provision `@xyztech.com` Auth users with `app_metadata: { user_id, role, username }`. It reads initial passwords from `SEED_PASSWORD_<USERNAME>` / `DEMO_MANAGER_PASSWORD` / `DEMO_EMPLOYEE_PASSWORD` or generates cryptographically random passwords if unset.

## Known limitations

- **Schema DDL management:** DDL, `is_manager()`, and RLS policies were configured directly in the Supabase SQL Editor and are not stored as versioned migration files inside `supabase/`.
- **Rate limiting and CSP:** `/api/ai/*` uses an in-memory per-user rate limit (resets on serverless cold starts), and no CSP header is set due to the static inline pre-paint theme script in `src/app/layout.tsx`.
