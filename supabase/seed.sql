-- Seed demo reviews for XYZ Tech relative to the current month.
-- Assumes users with ids 1..21 already exist in public.users.

truncate table reviews restart identity;

with months as (
  select
    date_trunc('month', current_date)::date as m0,
    (date_trunc('month', current_date) - interval '1 month')::date as m1,
    (date_trunc('month', current_date) - interval '2 months')::date as m2,
    (date_trunc('month', current_date) - interval '3 months')::date as m3
)
insert into reviews (
  employee_id,
  manager_id,
  review_month,
  output_quality,
  attendance,
  teamwork,
  comment,
  created_at
)
select
  v.employee_id,
  v.manager_id,
  v.review_month,
  v.output_quality,
  v.attendance,
  v.teamwork,
  v.comment,
  (v.review_month + interval '25 days 10 hours') at time zone 'UTC'
from months
cross join lateral (
  values
    -- Priya Nair (2): improving trajectory + current month reviewed
    (2, 1, months.m3, 3, 4, 3, 'Delivered assigned tickets on time, though pull requests needed a couple of revision passes for edge cases.'),
    (2, 1, months.m2, 4, 4, 4, 'Cleaner code reviews this month and helped pair on the billing bug fix without being asked.'),
    (2, 1, months.m1, 4, 5, 4, 'Zero missed standups and took ownership of the onboarding checklist refactor ahead of release.'),
    (2, 1, months.m0, 5, 5, 5, 'Shipped the API pagination work cleanly with tests and unblocked two teammates during sprint wrap-up.'),

    -- Amit Verma (3): attendance drops each month
    (3, 1, months.m3, 4, 5, 4, 'Reliable feature delivery and consistent attendance through all sprint ceremonies.'),
    (3, 1, months.m2, 4, 3, 4, 'Output remained solid, though late arrivals to morning standups happened three times without notice.'),
    (3, 1, months.m1, 4, 2, 4, 'Technical work is strong when online, but repeated unscheduled absences delayed handoffs with QA.'),

    -- Sneha Rao (4): last month is 5/5/5 with negative comment (score vs comment mismatch demo)
    (4, 1, months.m3, 4, 4, 4, 'Handled the reporting export tasks smoothly and kept status notes clear in the tracker.'),
    (4, 1, months.m2, 4, 4, 3, 'Solid individual delivery, though handoff notes to backend teammates were brief.'),
    (4, 1, months.m1, 5, 5, 5, 'Missed two sprint deadlines this month and showed poor communication when blockers came up.'),

    -- Karan Mehta (5): new joiner, last month only
    (5, 1, months.m1, 4, 5, 4, 'Ramped up quickly in his first full month, picked up starter bugs cleanly, and asked thoughtful questions.'),

    -- Divya Iyer (6): steady around 3
    (6, 1, months.m3, 3, 3, 3, 'Met baseline sprint expectations and kept regular hours, with room to speak up more in planning.'),
    (6, 1, months.m2, 3, 4, 3, 'Consistent attendance and steady ticket completion, though complex tasks still need frequent check-ins.'),
    (6, 1, months.m1, 3, 3, 3, 'Maintained steady pace on maintenance work; next step is taking ownership of a small feature end to end.'),

    -- Rohan Gupta (7): no reviews (empty state demo)

    -- Ananya Das (8): consistently strong + current month reviewed
    (8, 1, months.m3, 5, 5, 4, 'Zero-regression release on the search filters and thorough documentation for the support team.'),
    (8, 1, months.m2, 5, 4, 5, 'Led the incident postmortem constructively and mentored Karan through his initial PRs.'),
    (8, 1, months.m1, 5, 5, 5, 'Delivered high-impact performance fixes early and kept cross-team reviews moving smoothly.'),
    (8, 1, months.m0, 5, 5, 5, 'Consistently sets the quality bar for the team and stepped in to cover release verification.'),

    -- Vikram Singh (9): last month low (2, 3, 2)
    (9, 1, months.m3, 3, 4, 3, 'Completed routine UI fixes reliably and stayed aligned during daily syncs.'),
    (9, 1, months.m2, 3, 3, 3, 'Hit sprint goals late in the cycle; needs tighter time estimates on backend integration.'),
    (9, 1, months.m1, 2, 3, 2, 'Left two PRs with failing checks for days and skipped code review feedback from teammates.'),

    -- Meera Joshi (10): teamwork strong, output uneven
    (10, 1, months.m3, 3, 4, 5, 'Always ready to help teammates debug issues, though her own feature task slipped by two days.'),
    (10, 1, months.m2, 2, 4, 5, 'Great collaboration during the hackathon week, but sprint deliverables had several avoidable regressions.'),
    (10, 1, months.m1, 3, 4, 5, 'Coordinated smoothly with design on edge cases; focusing more on pre-PR testing will raise output.'),

    -- Arjun Reddy (11): improving steadily + current month reviewed
    (11, 1, months.m3, 3, 4, 3, 'Wrapped up assigned API endpoints on schedule, though error handling needed extra review feedback.'),
    (11, 1, months.m2, 4, 4, 4, 'Picked up the caching refactor cleanly and wrote clear migration notes for the rest of the backend group.'),
    (11, 1, months.m1, 4, 5, 4, 'Zero missed standups and paired patiently with Nikhil on local environment setup.'),
    (11, 1, months.m0, 5, 4, 5, 'Led the webhook retry fix from root cause to rollout and kept QA updated at every checkpoint.'),

    -- Pooja Patel (12): steady reliable 4s
    (12, 1, months.m3, 4, 4, 3, 'Delivered the invoice export views reliably; sharing progress earlier in Slack will help dependent tasks.'),
    (12, 1, months.m2, 4, 4, 4, 'Consistent sprint velocity and thoughtful UI polish on form validation states.'),
    (12, 1, months.m1, 4, 4, 4, 'Kept ticket estimates accurate and reviewed teammates'' PRs within the same afternoon.'),

    -- Nikhil Bansal (13): new joiner, last month only
    (13, 1, months.m1, 4, 4, 4, 'Settled in well during his first month, closed four starter issues, and documented setup steps he hit.'),

    -- Kavya Menon (14): improving from uneven start + current month reviewed
    (14, 1, months.m3, 3, 3, 4, 'Collaborated well with product on specs, though two frontend tickets spilled into the next sprint.'),
    (14, 1, months.m2, 3, 4, 4, 'Attendance improved this month and test coverage on her components was noticeably stronger.'),
    (14, 1, months.m1, 4, 4, 4, 'Shipped the role filter updates smoothly and caught an accessibility bug before release.'),
    (14, 1, months.m0, 4, 5, 5, 'Stepped up to coordinate the design QA sweep and closed every follow-up issue before freeze.'),

    -- Saurabh Kulkarni (15): declining output and teamwork
    (15, 1, months.m3, 4, 4, 4, 'Delivered the audit log query work on time and kept sync updates concise.'),
    (15, 1, months.m2, 3, 4, 3, 'Code quality dipped slightly under tight deadlines and PR comments sat unaddressed for two days.'),
    (15, 1, months.m1, 2, 4, 3, 'Shipped a broken migration that blocked staging and did not flag the issue until QA pinged.'),

    -- Ishita Banerjee (16): no reviews yet (empty state)

    -- Harsh Agarwal (17): new joiner, last 2 months
    (17, 1, months.m2, 3, 4, 4, 'Good energy in onboarding sessions; needed guidance breaking larger tasks into smaller PRs.'),
    (17, 1, months.m1, 4, 4, 4, 'Applied review feedback quickly in month two and delivered the CSV import validation cleanly.'),

    -- Neha Kapoor (18): steady strong performer
    (18, 1, months.m3, 4, 4, 4, 'Dependable backend delivery and clear API contracts shared ahead of frontend integration.'),
    (18, 1, months.m2, 4, 5, 4, 'Present for every sprint ritual and helped triage customer-reported latency spikes promptly.'),
    (18, 1, months.m1, 4, 4, 5, 'Great cross-team coordination during the billing upgrade and thorough runbook updates.'),

    -- Aditya Chauhan (19): declining across all dimensions
    (19, 1, months.m3, 4, 4, 4, 'Solid output on notification templates and reliable availability throughout the sprint.'),
    (19, 1, months.m2, 3, 3, 3, 'Missed two afternoon syncs and left edge-case tests incomplete on the webhook handler.'),
    (19, 1, months.m1, 2, 3, 2, 'Tasks slipped past sprint close without early warning and team handoffs were rushed.'),

    -- Tanvi Deshmukh (20): consistently high scores + current month reviewed
    (20, 1, months.m3, 4, 5, 4, 'High-precision UI work and dependable attendance across all planning and retro sessions.'),
    (20, 1, months.m2, 5, 5, 4, 'Simplified the table state logic and eliminated a long-standing keyboard navigation bug.'),
    (20, 1, months.m1, 4, 5, 5, 'Proactively mentored Harsh on component patterns while keeping her own sprint queue clear.'),
    (20, 1, months.m0, 5, 5, 5, 'Delivered the responsive settings redesign ahead of schedule with zero regressions reported.'),

    -- Siddharth Malhotra (21): improving attendance and teamwork
    (21, 1, months.m3, 3, 2, 3, 'Work quality was acceptable, though missed morning standups slowed coordination with design.'),
    (21, 1, months.m2, 3, 3, 4, 'Much better standup consistency this month and stepped in to help Pooja verify edge cases.'),
    (21, 1, months.m1, 4, 4, 4, 'Sustained reliable attendance and delivered cleaner, well-tested PRs across all sprint tasks.')
) as v(employee_id, manager_id, review_month, output_quality, attendance, teamwork, comment);
