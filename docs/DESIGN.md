# Design

The interface follows the look of the Supabase dashboard: a neutral dark gray base, thin borders instead of shadows, small radii, one green brand color used sparingly. The brief asks for this look directly, so it overrides any generic design advice from installed skills.

Spend the personality in one place: the green. Everything else stays quiet.

## Tokens

Define in `globals.css`. Dark only, so set `color-scheme: dark` on `html`. Use the token syntax of the installed Tailwind version (on v4 that is an `@theme` block with `--color-*` variables, see `ARCHITECTURE.md`). Check the Tailwind docs for utility names before using them, since some scale names changed in v4.

| Token | Value | Use |
|---|---|---|
| `canvas` | `#171717` | Page background |
| `surface` | `#1C1C1C` | Cards, header, dialogs |
| `raised` | `#232323` | Inputs, hovered rows, skeleton blocks |
| `line` | `#2E2E2E` | Default 1px borders and dividers |
| `line-strong` | `#3A3A3A` | Input borders, hovered borders |
| `fg` | `#EDEDED` | Primary text |
| `muted` | `#A0A0A0` | Secondary text |
| `faint` | `#6B6B6B` | Placeholders only |
| `brand` | `#3ECF8E` | Accent: focus ring, links, selected states, positive scores |
| `brand-strong` | `#006239` | Primary button fill |
| `brand-soft` | `#3ECF8E` at 12% opacity | Badge and selected backgrounds |
| `warn` | `#F5B73D` | Middle scores, warnings |
| `danger` | `#F2555A` | Low scores, errors |

Hex values are close approximations of the Supabase palette. Use them as the single source of truth in `globals.css` and never repeat hex in components.

Score colors: 1 to 2 uses `danger`, 3 uses `warn`, 4 to 5 uses `brand`. Never rely on color alone. Always show the number.

## Typography

- One family: the project's default sans (Geist). Numbers use `tabular-nums`.
- Page title: `text-xl font-semibold tracking-tight`
- Section title: `text-sm font-medium`
- Body: `text-sm` (14px) in lists and cards, `text-base` (16px) in inputs
- Secondary text: `text-sm text-muted`
- No uppercase labels, no tracked-out eyebrows above headings, no monospace labels.

## Shape and surfaces

- Radius: inputs and buttons `rounded-md`, cards `rounded-lg`, dialogs `rounded-xl`, bottom sheet `rounded-t-2xl`
- Surfaces are separated by background and a 1px `border-line`, not by shadows
- Only dialogs and sheets get a shadow: `shadow-2xl shadow-black/50`
- No gradients, no glass blur except a very light overlay blur behind dialogs
- Spacing on a 4px grid. Page padding `px-4` on mobile, `md:px-6`. Content max width `max-w-5xl`, centered.

## Components

**Button.** Height `h-10` (`h-11` on mobile for touch). Variants:
- primary: `bg-brand-strong border border-brand/40 text-fg`, hover brightens the border
- secondary: `bg-raised border border-line-strong text-fg`
- ghost: transparent, hover `bg-raised`
- Loading state shows a small Lucide `Loader2` spinning and disables the button. Press feedback: `active:scale-[0.97]` with a short transition.

**Input, Textarea, Select.** `bg-raised border border-line-strong rounded-md`, 16px text, focus ring `ring-2 ring-brand/50` and border `brand`. Labels sit above, `text-sm font-medium`. Select is a styled native `<select>` so mobile gets the native picker.

**ScoreSelector.** Label with the dimension name, then five equal buttons (1 to 5) in a row filling the width, each at least 44px tall. Selected button gets `bg-brand-soft border-brand text-brand` and a quick CSS overshoot scale on selection. Nothing preselected. Under the row, small `text-muted` hints for the ends: "Needs work" at 1 and "Excellent" at 5.

**ScoreBar.** Label, a 6px track in `raised`, a fill in the score's tone with a CSS width transition, number on the right.

**Badge.** `rounded-full px-2 py-0.5 text-xs`. Reviewed: `bg-brand-soft text-brand`. Pending: `bg-raised text-muted border border-line`.

**Avatar.** 36px circle, `bg-raised`, two-letter initials in `text-muted`. No images.

**Switch.** Pure CSS toggle, 36 by 20px, the thumb slides with a short overshoot transition. On state uses `brand-strong` track.

**Card.** `bg-surface border border-line rounded-lg p-4`.

**Dialog.** Built on `@radix-ui/react-dialog` for focus trap, Escape and aria, animated with Motion. On mobile it is a bottom sheet pinned to the bottom, `max-h-[90dvh]`, scrollable, with `pb-[env(safe-area-inset-bottom)]`. From `md` up it is a centered panel `max-w-lg`. Includes a close icon button.

**Toast.** Small card at the bottom center, `bg-raised border border-line`, Lucide `CheckCircle2` in brand green, auto-dismisses after 3 seconds, animated with Motion.

**EmptyState.** Lucide icon in a muted circle, one line of title, one line of explanation, an optional button.

## Screens (360px wide first)

Login:

```
+----------------------------+
|                            |
|        [X] XYZ Tech        |
|     Monthly check-ins      |
|                            |
|  Username                  |
|  [______________________]  |
|  Password                  |
|  [______________________]  |
|  [       Log in         ]  |
|                            |
|  Demo accounts             |
|  [Ravi, manager]           |
|  [Priya, employee]         |
+----------------------------+
```

Centered card, the logo mark is a small `brand-strong` rounded square with a Lucide `Users` icon. Demo account chips fill the form when tapped.

Manager dashboard:

```
+----------------------------+
| [X] XYZ Tech        (RS) > |  header, 56px, sticky
+----------------------------+
| Team reviews               |
| [ December 2026       v ]  |
| 5 of 20 reviewed           |
| [=====-----------------]   |
| Pending only         (o)   |
|                            |
| (PN) Priya Nair            |
|      Reviewed       4.3  > |
| (AV) Amit Verma            |
|      Pending             > |
| (SR) Sneha Rao             |
|      Pending             > |
|                            |
|                   [* Ask]  |  floating HR chat button
+----------------------------+
```

From `md` up the list becomes a two-column grid of rows, the header stats sit on one line, and the floating button stays bottom-right.

Review dialog:

```
+----------------------------+
| Review Amit Verma      [x] |
| December 2026              |
|                            |
| Output quality             |
| [1][2][3][4][5]            |
| Attendance                 |
| [1][2][3][4][5]            |
| Teamwork                   |
| [1][2][3][4][5]            |
|                            |
| Comment            0 / 500 |
| [______________________]   |
| [* Improve with AI]        |
|  (AI suggestion panel)     |
|  (consistency warning)     |
|                            |
| [Cancel]  [Save review]    |
+----------------------------+
```

Employee dashboard:

```
+----------------------------+
| [X] XYZ Tech        (PN) > |
+----------------------------+
| Hi, Priya                  |
| +------------------------+ |
| | Latest: November 2026  | |
| | 4.3 overall            | |
| | Output       ====  4   | |
| | Attendance   ====  5   | |
| | Teamwork     ===   3   | |
| +------------------------+ |
| +------------------------+ |
| | Personal growth plan   | |
| | Overall goal, strength,| |
| | 1-2 focus priorities,  | |
| | actions, next step     | |
| +------------------------+ |
| +------------------------+ |
| | * Performance trend    | |
| | Factual summary text...| |
| +------------------------+ |
| History                    |
| o  November 2026      4.3  |
| |  scores + comment        |
| o  October 2026       4.0  |
| |  scores + comment        |
+----------------------------+
```

From `md` up: a two-column layout, the review timeline on the left (wide) and summary + Personal Growth Plan + Performance Trend cards stacked in the right column (not sticky so tall growth plans do not clip below the viewport).

Personal Growth Plan hierarchy: `border-brand/20` card with `Target` icon and `"AI"` badge, refresh icon button, a highlighted `bg-brand-soft` overall goal block, a `"What's going well"` strength row, up to 2 scannable focus-priority sub-cards (`bg-raised/60` with `danger`/`warn`/`brand` priority badges, score/comment evidence, 2–3 daily actions, and a `"By next review"` measure), and a `"Start today"` next-step footer. With 1 review, displays a limited-history notice. With 0 reviews, displays an empty state without making an AI call. Shows a layout-matched skeleton while generating and `"Couldn't generate this. Try again."` with retry on failure.

Timeline: a 1px `line` vertical rule, a small circle node per month (`brand` for the latest, `line-strong` for older), and a Card per review.

HR chat sheet (manager only): bottom sheet on mobile, right-side panel from `md`. Message list, suggested question chips above the input, a text input with a send icon button. Assistant messages are left aligned on `surface`, user messages right aligned on `brand-strong`.

## AI treatment

AI features share one visual marker: the Lucide `Sparkles` icon in `brand`, and a small "AI" badge on generated text. AI buttons are secondary buttons with a `brand/30` border. Generated content sits in a card with a `border-brand/20` border. While waiting, show skeleton lines in that same card. Never show raw error text from the AI. Show "Couldn't generate this. Try again." with a retry button.

## Skeleton loading

- Build one `Skeleton` component: a `div` with `animate-pulse rounded-md bg-raised`. It accepts a `className` for size.
- Each screen has its own skeleton file next to the real component (`EmployeeListSkeleton`, `TimelineSkeleton`, and so on). It must match the real layout's heights and widths so nothing jumps when data arrives.
- Loaded content fades in with the `animate-fade-in` class (250ms ease-out, defined in `globals.css`). That is the one entrance animation in the app.
- Put `aria-busy="true"` on the region while loading.
- Every load lasts at least `MIN_LOADING_MS` (1000ms). See `ARCHITECTURE.md`.
- Use a skeleton for page and list loading. Use a small spinner only inside buttons.

## Motion

Keep it small and soft.

- Dialogs, sheets and toasts use Motion with springs from `src/lib/motion.ts`:
  - `bounce`: `{ type: "spring", stiffness: 420, damping: 26, mass: 0.8 }` for dialog and toast entrances
  - `soft`: `{ type: "spring", stiffness: 300, damping: 30 }` for the bottom sheet
- Centered dialog: from `opacity 0, scale 0.92, y 8` to `opacity 1, scale 1, y 0`. Exit is a quick fade and `scale 0.96`.
- Bottom sheet: slides up from `y: "100%"` with the `soft` spring. Exit is a 200ms ease-in slide down.
- Overlay fades in and out over 150ms.
- Everything else is CSS: hover, press, switch, progress fill, score button pop, skeleton pulse, content fade-in.
- Respect reduced motion: no spring bounce, content simply appears.

## Responsive and accessibility

- Mobile first. Unprefixed classes target 360px. `md` (768px) and `lg` (1024px) add columns and spacing.
- Use `min-h-dvh`, not `100vh`, for full-height layouts.
- Visible focus ring on every interactive element. Tab order follows reading order.
- Every input has a label. Icon-only buttons have `aria-label`. Status is conveyed by text as well as color.
- Contrast: `fg` and `muted` on `canvas` and `surface` pass AA. `faint` is for placeholders only.
