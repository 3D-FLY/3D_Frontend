---
name: 3D-Fly Dashboards
description: Visual language of the Admin, Seller and Supplier dashboards on mobile. Dark glass surfaces, one brand green, one home skeleton for all roles. An improvement of what exists, not a redesign.
status: final
updated: 2026-12-28
colors:
  # Alpha tokens. Resolved over surface-page: glass = #2E2E2E, hairline is decorative only.
  surface-page: '#222222'
  surface-glass: 'rgba(149,149,149,0.10)'
  surface-bar: '#222222'
  border-hairline: 'rgba(255,255,255,0.10)'
  ink-primary: '#FFFFFF'
  ink-secondary: '#A1A1AA'
  ink-decorative: '#71717A'
  brand-green: '#5AC422'
  # Status hexes mirror the Tailwind classes in src/constants/orderStatusConfig.ts, which stays canonical.
  status-action: '#FB923C'
  status-queued: '#FACC15'
  status-progress: '#38BDF8'
  status-done: '#4ADE80'
  status-problem: '#F87171'
  status-problem-on-tint: '#FCA5A5'
  status-inactive: '#A1A1AA'
typography:
  page-title:
    fontFamily: Montserrat
    fontSize: 'clamp(22px, 2.5vw, 32px)'
    fontWeight: 600
  card-title:
    fontFamily: Montserrat
    fontSize: 'clamp(16px, 1.6vw, 24px)'
    fontWeight: 600
    letterSpacing: 0.1em
  figure:
    fontFamily: Montserrat
    fontSize: 28px
    fontWeight: 700
    lineHeight: 1.1
  tile-number:
    fontFamily: Montserrat
    fontSize: 32px
    fontWeight: 700
    lineHeight: 1
  label:
    fontFamily: Montserrat
    fontSize: 11px
    fontWeight: 600
    letterSpacing: 0.12em
  body:
    fontFamily: Montserrat
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.4
  nav-label:
    fontFamily: Montserrat
    fontSize: 11px
    fontWeight: 500
rounded:
  md: 6px
  card: 16px
  full: 9999px
spacing:
  '2': 8px
  '3': 12px
  '4': 16px
  '6': 24px
  top-bar-height: 56px
  bottom-bar-height: 64px
  tap-target-min: 44px
  row-min: 48px
  tile-height: 110px
motion:
  # Extra group, not part of the Google Labs spec. Style "soft", chosen from .working/motion-options.html.
  duration-exit: 140ms
  duration-close: 180ms
  duration-enter: 280ms
  stagger-step: 40ms
  stagger-max: 5
  ease-enter: 'cubic-bezier(0.22, 1, 0.36, 1)'
  ease-exit: 'cubic-bezier(0.4, 0, 1, 1)'
  ease-resize: 'cubic-bezier(0.4, 0, 0.2, 1)'
  distance: 18px
  press-scale: 0.97
components:
  card:
    backgroundColor: '{colors.surface-glass}'
    borderColor: '{colors.border-hairline}'
    rounded: '{rounded.card}'
    padding: '{spacing.4}'
  summary-card:
    backgroundColor: '{colors.surface-glass}'
    rounded: '{rounded.card}'
    typography: '{typography.figure}'
    textColor: '{colors.ink-primary}'
    labelColor: '{colors.ink-secondary}'
  status-tile:
    backgroundColor: '{colors.surface-glass}'
    rounded: '{rounded.card}'
    height: '{spacing.tile-height}'
    typography: '{typography.tile-number}'
    labelColor: '{colors.ink-primary}'
  status-pill:
    rounded: '{rounded.full}'
    typography: '{typography.label}'
  list-row:
    minHeight: '{spacing.row-min}'
    dividerColor: '{colors.border-hairline}'
    typography: '{typography.body}'
  button-primary:
    backgroundColor: '{colors.brand-green}'
    textColor: '#000000'
    minHeight: '{spacing.tap-target-min}'
  bottom-bar:
    backgroundColor: '{colors.surface-bar}'
    height: '{spacing.bottom-bar-height}'
    activeColor: '{colors.brand-green}'
    inactiveColor: '{colors.ink-secondary}'
    typography: '{typography.nav-label}'
  top-bar:
    backgroundColor: '{colors.surface-bar}'
    height: '{spacing.top-bar-height}'
  empty-line:
    textColor: '{colors.ink-secondary}'
    typography: '{typography.body}'
---

## Brand & Style

Dark, calm and glassy: translucent grey cards on a near-black page, white text, one brand green, and the turtle watermark behind it all. That identity stays. This document makes three roles look like one product on a phone and removes visual noise.

Every home screen opens the same way: a good-looking summary, then what is waiting. Beauty and tasks share the first screen; charts and marketing come after.

`EXPERIENCE.md` owns behavior. `DESIGN.md` and `EXPERIENCE.md` win over any mock.

## Colors

- **Brand green** (`{colors.brand-green}`, class `green-500`): active navigation, primary actions, links, and upward trends. It is not a status color.
- **Text**: `{colors.ink-primary}` for content, `{colors.ink-secondary}` for everything quieter, including placeholders and empty states. `{colors.ink-decorative}` is for dots and dividers only, never for text.
- **Surfaces**: page and both fixed bars use the same dark; a hairline separates the bars from content.

### One color, one meaning

Applies to every kind of status in every role. This is the **target**; the code changes it needs are listed in `EXPERIENCE.md` under Changes From Today's Code.

| Token | Meaning | Order statuses | Notification statuses | Other |
|---|---|---|---|---|
| `{colors.status-action}` | Waiting for someone to act | Pending | Open | Payment Pending |
| `{colors.status-queued}` | Confirmed, waiting its turn | Accepted, Ready | | Draft |
| `{colors.status-progress}` | Moving | Printing, Shipped | In Progress | |
| `{colors.status-done}` | Finished or healthy | DONE | Resolved | Active, Published, Paid |
| `{colors.status-problem}` | Something is wrong | Issue | | Payment Failed, connection Error |
| `{colors.status-inactive}` | Ended or off | Cancelled | | Inactive, Unavailable |

- **Ready** is yellow, not green: it is printed but still has to be shipped, so it is waiting its turn like Accepted.
- **Notifications** carry a colored strip on the left that shows their status (Open, In Progress, Resolved), never their type. The title names the type.
- Plan tiers (Basic, Pro, Enterprise) are a type, not a status. They use a neutral pill: `{colors.ink-secondary}` on glass.
- Teal `#22a8c4` has no meaning in this system. Use brand green for actions and white for figures.
- Chart series may use platform colors, always with a text label beside them.

### Contrast

Target: WCAG 2.2 AA (4.5:1 for text, 3:1 for icons and control edges). Computed ratios:

| Pair | On page and bars | On glass |
|---|---|---|
| `{colors.ink-primary}` | 15.9 | 13.7 |
| `{colors.ink-secondary}` | 6.2 | 5.3 |
| `{colors.ink-decorative}` | 3.3, not for text | 2.8, not for text |
| `{colors.brand-green}` | 7.1 | 6.1 |
| Lowest status color, `{colors.status-problem}` | 5.8 | 4.9 |

Red text on its own red tint drops to 4.3, so pills use `{colors.status-problem-on-tint}` for the Issue label.

## Typography

Montserrat only. One page title per page. Strings are title case in source; uppercase comes from CSS and is limited to card titles, `{typography.label}` and pills.

Nothing on a phone is smaller than 11px. Bottom-bar labels are title case, not uppercase: measured in Montserrat, "Notifications" is 84px wide in today's 10px uppercase but has only 67px in a five-item bar at 375px, so it is cut to "Notificat…". In 11px title case it is 71px and fits a four-item bar down to 320px.

## Layout & Spacing

- Single column below `md`. Page padding `{spacing.4}`, `{spacing.3}` between tiles, `{spacing.4}` between cards, `{spacing.6}` before the marketing area.
- Content scrolls between the two fixed bars and clears the device safe area.
- On a 375×667 phone the summary card and all four status tiles fit on the first screen, with the top of the next card showing. Checked in the mock.

## Elevation & Depth

No shadows for hierarchy. **Never place glass inside glass.** Cards may be siblings on the page, but inside a card there are only rows, hairlines and spacing: no nested box with its own fill or border.

Two ways to comply:
1. A section is one card, and its content is rows.
2. A list is a set of cards directly on the page, with a plain heading above (`DashboardCard bareOnMobile`).

`withBackground={false}` does not help here: despite its name it leaves the glass on and only changes overflow.

## Shapes

`{rounded.card}` for cards and tiles, `{rounded.md}` for inputs, `{rounded.full}` for buttons, pills, filter chips and the segmented control.

## Components

Names match `EXPERIENCE.md`. The code component is in parentheses.

- **Top Bar** (`MobileTopBar`): logo, role title, profile avatar. Same in all roles.
- **Bottom Bar** (`MobileBottomNav`): icon above label. The active item is brand green *and* has a second cue: a short bar on its top edge.
- **Profile Menu** (`UserMenu`): dark panel under the avatar, `{spacing.row-min}` rows, Sign out in red at the end.
- **Role Dots** (`RoleSwitcher`): three solid grey dots, one per role, close together (18px between centers). At the very bottom of the desktop sidebar, in the phone's Top Bar next to the avatar, and in the landing footer. 8px in `{colors.ink-decorative}`; the current role is 10px in `{colors.ink-secondary}`. No visible text. Tap area 44px high and 18px wide, 30px for the outer two: an exception to `{spacing.tap-target-min}`.
- **Summary Card**: two equal figures with a thin divider. Each has a label, a white number, and a trend line. Trend is green when up and `{colors.ink-secondary}` when flat or down. About 105px high.
- **Status Tile** (`StatusBadge` in `StatusBadgeGrid`): two per row. Centered number in the status color, with the label inside the tile below it. A small chevron next to the label marks a tile that opens something. No colored strip. This look is **mobile only**. Desktop keeps its original tile: the number in a box, the label under the box, no chevron.
- **Card** (`DashboardCard`): title left, "View All" right, hairline, then rows.
- **List Row**: title, one quiet line, chevron. No fill or border of its own.
- **Notification Row** (`NotificationListItem`): a List Row with a 4px status-colored strip on the left. The status label is also available to screen readers.
- **Order Card** (`OrderCardsMobile`): one card per order, directly on the page. Number and Status Pill on top.
- **Action Button** (`ActionButton`): pill shape, title case, 44px tall on mobile. Primary is filled green, one per screen. Secondary is outlined. Problem actions are quiet red text; filled red only confirms in a dialog.
- **New Order Row** (Supplier): order line, then Reject (outlined) and Accept (`{components.button-primary}`) side by side beneath it at full row width, `{spacing.2}` apart. Once accepted, the row shows an Accepted pill and a single Start Printing button.
- **Status Pill** (`OrderStatusPill`, `ActiveBadge`): text on a 10% tint of its own color, always with the label.
- **Filter Select** (`FilterSelect`, mobile): a full-width field, `{spacing.tap-target-min}` high, styled like the search field. Quiet label ("Status:"), then the current choice with its status dot, and a chevron. Options open in a popup from the bottom edge, with a check mark on the current one.
- **Filter Chips** (desktop only): selected is green text on a green tint with a visible border.
- **Segmented Control** (Admin Users page, mobile only): two halves in a rounded track, selected half filled with brand green, a count beside each label.
- **Best Seller Card** (Seller): own card, 120px product image (96px today), name, orders and revenue.
- **Chart Card**: Recharts defaults from `.claude/rules/styling.md`, about 150px plot height, axis text in `{colors.ink-secondary}`.
- **Empty Line**: the card stays and shows one line in `{colors.ink-secondary}`.
- **All Clear Line**: check icon in `{colors.status-done}` and one white line, directly under the status tiles.
- **Modal** (`Modal`): short confirmations only. Labelled close button at `{spacing.tap-target-min}`.

### Motion

Style: **soft**. A short slide that shows where you went, then stillness. Motion explains a change; it never decorates. Applies to all roles, at every width.

| What | Enter | Exit |
|---|---|---|
| Page | Blocks slide `{motion.distance}` and fade in, `{motion.duration-enter}`. Forward comes from the right, Back from the left. | None: the old page is replaced at once. The bars and the desktop banner stay still. |
| Cards, tiles and rows | They are the blocks of the page entrance, `{motion.stagger-step}` apart. From item `{motion.stagger-max}` on, all enter together. | With the page |
| Popup from the bottom edge | Slides up its full height, `{motion.duration-enter}`; the backdrop fades in | Slides down, `{motion.duration-close}` |
| Centered dialog | Rises `{motion.distance}` and fades in, `{motion.duration-enter}` | Fades out, `{motion.duration-close}` |
| Small menu | Drops 8px and fades in, `{motion.duration-exit}` | Fades out, `{motion.duration-exit}` |
| Message with Undo | Rises 16px and fades in, `{motion.duration-enter}` | Fades out, `{motion.duration-exit}` |
| Row that leaves a list | (none) | Fades, then closes its height with `{motion.ease-resize}`, `{motion.duration-enter}`, so the rows below move up |

- **Active mark** (bottom bar line, Stores / Suppliers switch): slides from the previous item to the new one while the text colors fade, `{motion.duration-enter}` with `{motion.ease-enter}`. The bar itself never moves or disappears. With the switch, the title, switch and search stay still and only the list fades in, all cards together.
- **Button press:** shrinks to `{motion.press-scale}` and back, 160ms in all.
- **Status change in place:** the pill cross-fades, `{motion.duration-exit}`. The row does not move.
- **Filter change:** the list cross-fades, `{motion.duration-exit}`, without a stagger.
- **Numbers** show their real value at once. They never count up from 0.
- **Charts** enter with their card and draw themselves in about 500ms. With reduced motion they are ready at once.
- Enter uses `{motion.ease-enter}`, exit uses `{motion.ease-exit}`. Exit is always shorter than enter.
- **One entrance per element.** A block that enters by itself does not sit in a wrapper that also animates.
- A page is still within 500ms of appearing (280ms plus five steps of 40ms).
- **Reduced motion:** everything becomes a `{motion.duration-exit}` fade. No slide, scale or stagger.

Visual references:
- [Motion styles](.working/motion-options.html): option B is the chosen one. The demo removes a row on Accept to show how a row leaves; in the product the row leaves on Start Printing.
- [All three homes](.working/mobile-homes-uniform.html): the approved skeleton and tile look.
- [Detail and list pages](.working/mobile-card-combo.html): the "no glass inside glass" rule. Its colors and labels are outdated.
- [Early options](.working/mobile-card-options.html): superseded, kept for history.

## Do's and Don'ts

| Do | Don't |
|---|---|
| Open every home with Summary Card, then Status Tiles | Give one role its own opening |
| Rows and hairlines inside a card | Boxes inside a card |
| One meaning per color, always with a label | Color as decoration or as the only signal |
| `{colors.ink-secondary}` for quiet text | Zinc-500 or faded white for text |
| 11px and up | 9px and 10px labels |
| Exit faster than enter, and one entrance per element | Bounce, looping motion, or a page and its cards animating on top of each other |
| Reuse the shared kit | Per-page copies of cards, badges and modals |
