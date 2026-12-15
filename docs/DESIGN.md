# Design

The interface follows the look of the Supabase dashboard with three theme modes: light, dark, and system (system is the default). Dark mode uses a neutral dark gray base with Supabase green; light mode uses a soft warm-gray base (never pure white for the page background) with a deeper WCAG-AA green for text and primary buttons. Both themes rely on thin borders instead of heavy shadows, small radii, and one green brand color used sparingly.

Spend the personality in one place: the green. Everything else stays quiet.

## Theme modes and switch

- **Modes:** `light`, `dark`, and `system`. `system` is the default, follows `prefers-color-scheme`, and updates live if the OS/browser theme changes while the app is open.
- **Persistence:** stored in `localStorage` under `xyz-tech-theme` (completely separate from Supabase and AI code).
- **No flash of wrong theme:** a small inline `<script>` in the root layout `<head>` reads `localStorage` and `prefers-color-scheme` and applies `.dark` and `color-scheme` on `<html>` before the first paint (with `suppressHydrationWarning` on `<html>`). Implemented with plain CSS variables and this tiny script — no `next-themes` dependency.
- **Header switch and settings:** In logged-in views, `AppHeader` splits into two floating pill groups (`h-11` on mobile, `md:h-10` on desktop): a left pill containing only the brand mark and `XYZ Tech` name, and a right group with two pills — an account pill showing the user's name and avatar, and a circular `SettingsMenu` pill (`Settings` icon, `size-11 md:size-10`) that opens a popover with two options: **Theme** (`Light` `Sun`, `Dark` `Moon`, `System` `Monitor`) and **Log out** (`LogOut`). On `/login`, `ThemeSwitch` sits in the top-right corner as a matching circular pill (`size-11 md:size-10`) so theme switching works before signing in.

## Tokens

Define as CSS variables in `src/app/globals.css` under `:root` (light) and `.dark` (dark), and map them into Tailwind v4 `@theme inline` (`--color-*`, `--shadow-float`, `--font-sans`, `--font-heading`). Components only use semantic Tailwind classes (`bg-surface`, `text-fg`, `text-brand-text`, `border-line`) and never check which theme is active or hardcode theme colors. Check the Tailwind v4 docs for utility names before using them, since some scale names changed in v4.

Contrast notes on the light-mode starting picks:
- Normal text must meet WCAG AA (`>= 4.5:1`) in both themes.
- `#3FCF8E` has only `1.73:1` on `#EFEFEC` and `1.88:1` on `#F8F8F7`, so in light mode it is strictly decorative (`brand-glow` for the corner glow and `brand-soft` tint base) and never used as text.
- `#1F9D6B` achieves `3.24:1` on `#F8F8F7`, `2.99:1` on `#EFEFEC`, and `3.45:1` under `#FFFFFF`, so it fails WCAG AA for normal text and primary buttons. Light-mode `brand-text` and `brand-strong` are darkened to `#13734D` (`5.51:1` on `#F8F8F7`, `5.08:1` on `#EFEFEC`, `5.09:1` on `brand-soft`, `5.85:1` with `#FFFFFF` button text), and `brand` (non-text icons, bars, focus rings) uses `#1C8E61` (`3.36–3.88:1` UI graphic contrast across light surfaces).
- `#6B6B66` passes AA on `#EFEFEC` (`4.65:1`) and `#F8F8F7` (`5.04:1`) but drops to `4.28:1` on `subtle` (`#E8E8E3`, used in avatars and neutral badges), so light `muted` is nudged to `#60605B` (`5.14–5.95:1` everywhere).

| Token | Light | Dark | Use |
|---|---|---|---|
| `canvas` | `#EFEFEC` | `#171717` | Page background (Layer 0) |
| `surface` | `#F8F8F7` | `#1C1C1C` | Cards, header, dialogs, toasts |
| `raised` | `#FFFFFF` | `#232323` | Inputs, selects, secondary buttons, unselected score buttons, chat assistant bubbles, nested focus/comment cards |
| `subtle` | `#E8E8E3` | `#232323` | Skeleton blocks, score/progress tracks, avatars, neutral badges, unchecked switch track, row hover |
| `line` | `#D9D9D6` | `#2E2E2E` | Default 1px borders and dividers |
| `line-strong` | `#C2C2BC` | `#3A3A3A` | Input borders, hovered borders |
| `fg` | `#171717` | `#EDEDED` | Primary text |
| `muted` | `#60605B` | `#A0A0A0` | Secondary text |
| `faint` | `#767670` | `#6B6B6B` | Placeholders only |
| `brand` | `#1C8E61` | `#3ECF8E` | Non-text accents: icons, focus rings, active timeline dot, progress/score fills, AI card borders |
| `brand-glow` | `#3FCF8E` | `#3ECF8E` | Decorative background corner radial glow and soft tint base only |
| `brand-text` | `#13734D` | `#3ECF8E` | Green text: positive score numbers, AI/Reviewed/Maintain badge text, selected score numbers, growth plan labels |
| `brand-strong` | `#13734D` | `#006239` | Primary button fill, active switch track, user chat bubble, brand logo tile |
| `brand-fg` | `#FFFFFF` | `#EDEDED` | Text and icons on `brand-strong` (primary buttons, switch thumb, logo mark, user chat bubble) |
| `brand-soft` | `rgb(63 207 142 / 0.14)` | `rgb(62 207 142 / 0.12)` | Badge, selected score button, and highlighted goal backgrounds |
| `warn` | `#8A5000` | `#F5B73D` | Middle scores, warnings, medium priority (passes AA on surfaces and `warn/10`) |
| `danger` | `#B52329` | `#F2555A` | Low scores, errors, high priority (passes AA on surfaces and `danger/10`) |
| `overlay` | `rgb(23 23 23 / 0.35)` | `rgb(0 0 0 / 0.60)` | Dialog and sheet backdrop scrim |

Hex and RGB values live solely in `src/app/globals.css` and are never repeated in components.

Score colors: 1 to 2 uses `danger`, 3 uses `warn`, 4 to 5 uses `brand` (for bars) and `brand-text` (for numbers). Never rely on color alone. Always show the number.

## Background texture and glow

- **Layer 0:** flat `bg-canvas` on `<body>`. Page wrappers and layouts must stay transparent (never paint over `<body>` with `bg-canvas`) so the decorative layer remains visible.
- **Layer 1 (`BackgroundTexture`):** a single small `fixed inset-0 z-0 pointer-events-none` component rendered in `src/app/layout.tsx`, sitting behind page content (`relative z-10`) and never scrolling.
- **Texture:** a tactile inline SVG noise/grain pattern (`baseFrequency="0.38"`, `numOctaves="2"`, contrast-stretched with `feComponentTransfer`) at ~5% opacity in dark mode and ~9% opacity in light mode so grain stays clearly visible on `#EFEFEC` without muddying the surface.
- **Side glows:** circular radial glows of `brand-glow` (`#3FCF8E` / `#3ECF8E`) centered vertically on the Y axis (`top-1/2`) on both the left and right viewport edges so only each half-circle is visible (`4–19%` opacity in light mode, `7–10%` in dark mode), slowly expanding and contracting via CSS keyframes (`glow-breathe`, 18s and 22s ease-in-out).
- **Containment:** appears only on the page canvas; `Card` uses a translucent glass surface (`bg-transparent backdrop-blur-xs`) so the background texture shows softly behind cards, while inputs, dialogs, sheets, toasts, and nested inner cards use opaque `bg-surface`/`bg-raised` surfaces.
- **Motion:** zero animation on the grain texture itself; the slow corner glow animation runs via CSS keyframes and stops under `prefers-reduced-motion`.

## Typography

- Loaded via `next/font/google` in `src/app/layout.tsx` with `display: "swap"` and only the weights the design uses (no manual font files, no `<link>` tags):
  - **Headings:** `Manrope` (`--font-manrope`, weights `500`, `600`, `700`), mapped to `--font-heading` in `@theme inline` so `font-heading` works.
  - **Body and smaller text:** `Inter` (`--font-inter`, weights `400`, `500`, `600`), mapped to `--font-sans` in `@theme inline` so `font-sans` works.
- Numbers use `tabular-nums`.
- Page title: `font-heading text-xl font-semibold tracking-tight`
- Section title: `font-heading text-sm font-medium`
- Body: `text-sm` (14px) in lists and cards, `text-base` (16px) in inputs
- Secondary text: `text-sm text-muted`
- No uppercase labels, no tracked-out eyebrows above headings, no monospace labels.

## Shape and surfaces

- Radius: inputs and buttons `rounded-md`, cards `rounded-lg`, dialogs `rounded-xl`, bottom sheet `rounded-t-2xl`
- Surfaces are separated by background and a 1px `border-line`, not by shadows
- No heavy shadows in light mode; only dialogs, sheets, toasts, and the floating Ask button use the theme-aware `shadow-float` token (`0 12px 30px -10px rgb(23 23 23 / 0.14)` in light, `0 25px 50px -12px rgb(0 0 0 / 0.50)` in dark)
- No gradients on cards or buttons (the corner radial glow is restricted to the fixed page-background layer), light backdrop blur only on translucent `Card` surfaces (`backdrop-blur-xs`) and dialog/sheet overlays (`backdrop-blur-[2px]`)
- Spacing on a 4px grid. Page padding `px-4` on mobile, `md:px-6`. Content max width `max-w-[1600px]`, centered.

## Components

**Button.** Height `h-10` (`h-11` on mobile for touch). Variants:
- primary: `bg-brand-strong border border-brand/40 text-brand-fg`, hover brightens the border
- secondary: `bg-raised border border-line-strong text-fg`
- ghost: transparent, hover `bg-subtle`
- Loading state shows a small Lucide `Loader2` spinning and disables the button. Press feedback: `active:scale-[0.97]` with a short transition.

**Input, Textarea, Select.** `bg-raised border border-line-strong rounded-md`, 16px text, focus ring `ring-2 ring-brand/50` and border `brand`. Labels sit above, `text-sm font-medium`. Select is a styled native `<select>` so mobile gets the native picker.

**ScoreSelector.** Label with the dimension name, then five equal buttons (1 to 5) in a row filling the width, each at least 44px tall. Unselected uses `bg-raised border-line-strong text-muted`. Selected button gets `bg-brand-soft border-brand text-brand-text` and a quick CSS overshoot scale on selection. Nothing preselected. Under the row, small `text-muted` hints for the ends: "Needs work" at 1 and "Excellent" at 5.

**ScoreBar.** Label, a 6px track in `bg-subtle`, a fill in the score's tone (`bg-brand` / `bg-warn` / `bg-danger`) with a CSS width transition, number on the right in `text-brand-text` / `text-warn` / `text-danger`.

**Badge.** `rounded-full px-2 py-0.5 text-xs`. Reviewed / AI / Maintain: `bg-brand-soft text-brand-text`. Pending: `bg-subtle text-muted border border-line`.

**Avatar.** 36px circle, `bg-subtle`, two-letter initials in `text-muted`. No images.

**Switch.** Pure CSS toggle, 36 by 20px, the thumb (`bg-brand-fg`) slides with a short overshoot transition. Off state uses `bg-subtle`; on state uses `bg-brand-strong`.

**Card.** `rounded-2xl border border-line/70 bg-transparent backdrop-blur-xs p-4`.

**Dialog.** Built on `@radix-ui/react-dialog` for focus trap, Escape and aria, animated with Motion. Overlay uses `bg-overlay`. On mobile it is a bottom sheet pinned to the bottom, `max-h-[90dvh]`, scrollable, with `pb-[env(safe-area-inset-bottom)]`. From `md` up it is a centered panel `max-w-lg`. Includes a close icon button.

**Toast.** Small card at the bottom center, `bg-surface border border-line shadow-float`, Lucide `CheckCircle2` in `text-brand`, auto-dismisses after 3 seconds, animated with Motion.

**EmptyState.** Lucide icon in a `bg-subtle` circle, one line of title, one line of explanation, an optional button.

## Screens (360px wide first)

Login:

```
+----------------------------+
|                            |
|        [X] XYZ Tech        |
|     Monthly check-ins      |
|                            |
|  Email                     |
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

Centered card, the logo mark is the `BrandLogo` folded emerald X mark. Demo account chips for Ravi and Priya fill the form when tapped.

Manager dashboard:

```
+----------------------------+
| ([X] XYZ Tech)  ([Ravi  (RS)]) [*] |  split pill navbars, sticky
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
| ([X] XYZ Tech) ([Priya (PN)]) [*] |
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

Personal Growth Plan hierarchy: `border-brand/20` card with `Target` icon and `"AI"` badge, refresh icon button, a highlighted `bg-brand-soft` overall goal block, a `"What's going well"` strength row, up to 2 scannable focus-priority sub-cards (`bg-raised` with `danger`/`warn`/`brand` priority badges, score/comment evidence, 2–3 daily actions, and a `"By next review"` measure), and a `"Start today"` next-step footer. With 1 review, displays a limited-history notice. With 0 reviews, displays an empty state without making an AI call. Shows a layout-matched skeleton while generating and `"Couldn't generate this. Try again."` with retry on failure.

Timeline: a 1px `line` vertical rule, a small circle node per month (`brand` for the latest, `line-strong` for older), and a Card per review.

HR chat sheet (manager only): bottom sheet on mobile, right-side panel from `md`. Message list, suggested question chips above the input, a text input with a send icon button. Assistant messages are left aligned on `raised`, user messages right aligned on `brand-strong text-brand-fg`.

## AI treatment

AI features share one visual marker: the Lucide `Sparkles` icon in `brand`, and a small "AI" badge on generated text. AI buttons are secondary buttons with a `brand/30` border. Generated content sits in a card with a `border-brand/20` border. While waiting, show skeleton lines in that same card. Never show raw error text from the AI. Show "Couldn't generate this. Try again." with a retry button.

## Skeleton loading

- Build one `Skeleton` component: a `div` with `animate-pulse rounded-md bg-subtle`. It accepts a `className` for size.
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
