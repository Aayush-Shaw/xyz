# XYZ Tech

XYZ Tech is an internal monthly performance check-in application. Managers evaluate employees each month across key work dimensions and share written feedback, while employees review their score history and receive AI-assisted development guidance in one place.

## Key Features

**Performance Management**
- Monthly employee performance reviews (one review per employee per month).
- Three rating categories (`1–5` scale): Output Quality, Attendance, and Teamwork, paired with written manager comments.
- Role-based dashboards for managers (`/manager`) and employees (`/employee`).
- Chronological monthly score summary and feedback timeline for each employee.

**AI-Powered Features (Google Gemini)**
1. **AI Trend Summary** – summarizes an employee's recent performance across the last three months.
2. **AI Feedback Coach** – helps managers turn short notes into clear, constructive feedback.
3. **AI Consistency Checker** – detects possible mismatches between numeric ratings and written comments.
4. **AI HR Assistant** – answers manager questions about team review status, low scores, and score trends.
5. **Personalized Growth Plan** – provides individual improvement goals, daily action steps, and progress measures.

## Tech Stack

Next.js 16, React 19, TypeScript 5, Tailwind CSS 4, Supabase (PostgreSQL, Auth, Row Level Security), Google Gemini API, Motion, Lucide React, and Radix Dialog.

## Demo Credentials

- **Manager (Ravi Sharma):** email `ravi@xyztech.com`, password `manager123`
- **Employee (Priya Nair):** email `priya@xyztech.com`, password `emp123`

Demo autofill buttons for Ravi and Priya are available on `/login`.

## Getting Started

```bash
git clone <repository-url>
cd xyz-tech
npm install
```

Copy `.env.example` to `.env.local` and fill in your values:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `GEMINI_API_KEY`
- `GEMINI_MODEL` (optional, defaults to `gemini-3.5-flash-lite`)
- `SUPABASE_SERVICE_ROLE_KEY` (only needed locally when running `scripts/create-auth-users.ts`)

Then start the development server:

```bash
npm run dev
```

Every data load in `src/lib/data/reviews.ts` intentionally waits at least `1000ms` (`withMinDelay`) so skeleton states remain visible during transitions.

## Known Limitations

- **In-memory AI rate limit:** `/api/ai/*` routes enforce a per-user in-memory limit (20 requests per minute). In serverless or multi-instance deployments, this counter resets on cold starts and is not shared across instances.
- **No Content-Security-Policy (CSP) header:** Security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) are configured in `next.config.ts`, while CSP is omitted because the pre-paint theme switcher runs a static inline `<script>` in the root layout `<head>`.

## Documentation

- [Requirements](docs/REQUIREMENTS.md)
- [Architecture](docs/ARCHITECTURE.md)
- [AI Features](docs/AI_FEATURES.md)
- [Database](docs/DATABASE.md)
- [Design System](docs/DESIGN.md)
- [Coding Rules](docs/RULES.md)
- [Tasks](docs/TASKS.md)
- [AI Implementation Note (PDF)](AI_Implementation_Note.pdf)
