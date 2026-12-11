# Requirements

## Product

**XYZ Tech** is a small monthly performance check-in tool. One manager scores employees once a month on three dimensions and writes a comment. Each employee sees their own history as a timeline. AI features make the tool smarter, not just prettier.

## The original assignment (summary)

- Two roles: Manager and Employee
- Simple hardcoded login, no real auth system
- Manager dashboard: score an employee 1 to 5 on Output Quality, Attendance and Teamwork, add a written comment, submit
- Employee dashboard: monthly score history and manager feedback in a timeline
- Supabase (Postgres) stores one row per monthly review: scores, comment, employee, timestamp
- Use a free AI API in at least one meaningful way. It is judged on real value, not decoration.
- Stack: React or Next.js, Supabase, any free AI API
- To submit: hosted link, GitHub link, technical documentation, a short note on why AI was used this way and what would be improved with more time
- Deadline: 14 December 2026, 11:00 AM IST

## Decisions already made (do not ask again)

| Topic | Decision |
|---|---|
| Company / product name | Company: XYZ Tech. Product name: XYZ Tech |
| Theme | Light, dark, and system (system is the default), Supabase-inspired look (see `DESIGN.md`) |
| Layout | Mobile first, then `md` and up |
| Build order | Full interface with mock data first. Supabase after the interface is done. |
| Mock team | 21 people: 1 manager and 20 employees |
| Review month | Manager can pick any month from 12 months ago up to the current month. No future months. |
| Editing | No edit and no delete. The brief does not ask for it. A second review for the same employee and month is blocked. |
| Login | Hardcoded users. Session stays after a page refresh. Demo accounts are shown on the login page so reviewers can try both roles. |
| AI features | All five get UI: trend summary, personal growth plan, feedback coach, score vs comment check, HR chat |
| Loading | Skeleton screens everywhere data loads. Every load takes at least 1 second so the skeletons are visible. This stays on permanently, also after Supabase. |
| Animation | Simple and aesthetic. CSS first, Motion only where CSS cannot do it. |
| Icons | Lucide |
| Package manager | npm |
| Extra packages | Only `motion`, `lucide-react`, `@radix-ui/react-dialog`. No class-name helper (`clsx` was removed to keep things simple). |
| Versions | Always check the installed Next.js, Tailwind and TypeScript versions first and follow their current docs. No old-version techniques. |
| Instruction files | `AGENTS.md` at the root and everything else in `docs/` |

## Users

Hardcoded in `src/data/users.ts`. Ids must stay fixed because the database will reference them later.

| id | Name | Username | Password | Role |
|---|---|---|---|---|
| 1 | Ravi Sharma | ravi | manager123 | manager |
| 2 | Priya Nair | priya | emp123 | employee |
| 3 | Amit Verma | amit | emp123 | employee |
| 4 | Sneha Rao | sneha | emp123 | employee |
| 5 | Karan Mehta | karan | emp123 | employee |
| 6 | Divya Iyer | divya | emp123 | employee |
| 7 | Rohan Gupta | rohan | emp123 | employee |
| 8 | Ananya Das | ananya | emp123 | employee |
| 9 | Vikram Singh | vikram | emp123 | employee |
| 10 | Meera Joshi | meera | emp123 | employee |
| 11 | Arjun Reddy | arjun | emp123 | employee |
| 12 | Pooja Patel | pooja | emp123 | employee |
| 13 | Nikhil Bansal | nikhil | emp123 | employee |
| 14 | Kavya Menon | kavya | emp123 | employee |
| 15 | Saurabh Kulkarni | saurabh | emp123 | employee |
| 16 | Ishita Banerjee | ishita | emp123 | employee |
| 17 | Harsh Agarwal | harsh | emp123 | employee |
| 18 | Neha Kapoor | neha | emp123 | employee |
| 19 | Aditya Chauhan | aditya | emp123 | employee |
| 20 | Tanvi Deshmukh | tanvi | emp123 | employee |
| 21 | Siddharth Malhotra | siddharth | emp123 | employee |

## Functional requirements

### Login and session

- A1. Login page with username and password. Wrong credentials show a clear inline error.
- A2. After login, send the manager to `/manager` and an employee to `/employee`.
- A3. The session survives a refresh (stored in the browser, see `ARCHITECTURE.md`).
- A4. Visiting a page that belongs to the other role, or visiting while logged out, redirects to the right place.
- A5. Split pill header with brand pill on the left and account + settings pills (`Theme` toggle for `Light`, `Dark`, `System`, and `Log out`) on the right.
- A6. Login page lists the demo accounts. Tapping one fills the form.

### Manager dashboard (`/manager`)

- M1. List every employee (not the manager), alphabetical.
- M2. Month picker. Default is the current month.
- M3. Each row shows the status for the selected month: Reviewed with the average score, or Pending.
- M4. Progress line such as "5 of 20 reviewed" with a thin progress bar.
- M5. A "Pending only" toggle that filters the list.
- M6. Tapping a Pending employee opens the review form in a dialog. Fields: Output Quality, Attendance, Teamwork (each 1 to 5, all required, nothing preselected) and a comment (required, 10 to 500 characters, with a character counter). The submit button says "Save review".
- M7. Tapping a Reviewed employee opens the same dialog read-only showing that review.
- M8. One review per employee per month. Enforced in the UI and in the data layer.
- M9. After saving: dialog closes, the row flips to Reviewed, a toast confirms ("Review saved for Priya Nair"). No page reload.
- M10. Entry point to the HR chat (see AI).

### Employee dashboard (`/employee`)

- E1. An employee only ever sees their own reviews.
- E2. Summary card: latest review month, overall average, the three scores.
- E3. Timeline of all reviews, newest first: month, the three scores, average, manager comment, manager name.
- E4. Empty state when there are no reviews yet.
- E5. AI performance trend summary card (factual summary of recent performance only, see AI).
- E6. AI personal growth plan card (goal, strength, up to 2 improvement priorities with actions and observable measures, immediate next step, and empty state before the first review; see AI).

### AI (details in `AI_FEATURES.md`)

- AI-1. Trend summary on the employee dashboard
- AI-2. Feedback coach in the manager review form
- AI-3. Score vs comment consistency check in the manager review form
- AI-4. HR chat for the manager
- AI-5. Personalized growth plan on the employee dashboard

For now these call local mock functions. Real API comes in Phase 10.

### Loading, empty and error states

- Every screen that loads data shows a skeleton shaped like the final content, for at least 1 second.
- Every list has an empty state with plain wording and, where it makes sense, a next action.
- Every load has an error state with a "Try again" button.

## Non-functional requirements

- Strict TypeScript. No `any`.
- Works at 360px wide first.
- Keyboard accessible, visible focus, labels on every input, reduced motion respected.
- No layout shift when skeletons are replaced by content.
- Code looks hand-written by a normal developer (see `RULES.md`).

## Out of scope

Real authentication, password hashing, row level security, editing or deleting reviews, email notifications, admin screens, multiple managers, exports. Mention the security items as "what I would do with more time" in the final documentation.

## Mock data

Built in `src/data/` and loaded through the data layer in `ARCHITECTURE.md`. Review months are generated relative to today so the demo always has a pending current month. Month format is `YYYY-MM-01`.

Write comments the way a real manager would: one or two specific sentences, mentioning real work habits. No generic filler.

| Employee | Reviews | Purpose |
|---|---|---|
| Priya Nair | 3 previous months + current month | Scores improve over time |
| Amit Verma | 3 previous months | Attendance drops each month, good for improvement suggestions |
| Sneha Rao | 3 previous months | Last month is 5, 5, 5 but the comment describes missed deadlines and weak communication. This is the score vs comment mismatch demo. |
| Karan Mehta | last month only | New joiner, a single review |
| Divya Iyer | 3 previous months | Steady, all around 3 |
| Rohan Gupta | none | Empty state |
| Ananya Das | 3 previous months + current month | Consistently strong |
| Vikram Singh | 3 previous months | Last month low: 2, 3, 2 |
| Meera Joshi | 3 previous months | Mixed, teamwork strong, output uneven |
| Arjun Reddy | 3 previous months + current month | Improving steadily across output and teamwork |
| Pooja Patel | 3 previous months | Steady, reliable 4s |
| Nikhil Bansal | last month only | New joiner, a single review |
| Kavya Menon | 3 previous months + current month | Improving from uneven start |
| Saurabh Kulkarni | 3 previous months | Declining output and teamwork |
| Ishita Banerjee | none | Empty state |
| Harsh Agarwal | last 2 months | New joiner, two reviews |
| Neha Kapoor | 3 previous months | Steady strong performer |
| Aditya Chauhan | 3 previous months | Declining across all dimensions |
| Tanvi Deshmukh | 3 previous months + current month | Consistently high scores |
| Siddharth Malhotra | 3 previous months | Improving attendance and teamwork |

Only Priya, Ananya, Arjun, Kavya and Tanvi have a review for the current month, so "Who hasn't been reviewed this month?" returns a long, real list.
