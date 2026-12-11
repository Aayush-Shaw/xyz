# XYZ Tech

XYZ Tech is an internal monthly performance check-in application built as part of the Crystal Group assignment. Managers evaluate employees each month across key work dimensions and share written feedback, while employees review their score history and receive AI-assisted development guidance in one place.

## Key Features

**Performance Management**
- Monthly employee performance reviews (one review per employee per month).
- Three rating categories (`1–5` scale): Output Quality, Attendance, and Teamwork, paired with written manager comments.
- Role-based dashboards for managers (`/manager`) and employees (`/employee`).
- Chronological monthly score summary and feedback timeline for each employee.

**AI-Powered Features**
1. **AI Trend Summary** – summarizes an employee's recent performance across the last three months.
2. **AI Feedback Coach** – helps managers turn short notes into clear, constructive feedback.
3. **AI Consistency Checker** – detects possible mismatches between numeric ratings and written comments.
4. **AI HR Assistant** – answers manager questions about team review status, low scores, and score trends.
5. **Personalized Growth Plan** – provides individual improvement goals, daily action steps, and progress measures.

## Tech Stack

Next.js 16, React 19, TypeScript 5, Tailwind CSS 4, Supabase (PostgreSQL), Google Gemini API, Motion, Lucide React, and Radix Dialog.

## Demo Credentials

- **Manager (Ravi Sharma):** username `ravi`, password `manager123`
- **Employee (Priya Nair):** username `priya`, password `emp123`

## Getting Started

```bash
git clone <repository-url>
cd xyz-tech
npm install
```

Copy `.env.example` to `.env.local` and fill in your values for `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `GEMINI_API_KEY`, and optionally `GEMINI_MODEL`. Then start the development server:

```bash
npm run dev
```

## Documentation

- [Requirements](docs/REQUIREMENTS.md)
- [AI Features](docs/AI_FEATURES.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Database](docs/DATABASE.md)
- [Design System](docs/DESIGN.md)
- [AI Implementation Note (PDF)](AI_Implementation_Note.pdf)
