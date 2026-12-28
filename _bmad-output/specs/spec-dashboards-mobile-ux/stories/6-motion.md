---
title: 'Motion'
type: 'feature'
created: '2026-12-27'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
context: ['{project-root}/_bmad-output/planning-artifacts/ux-designs/ux-3D_Frontend-2026-12-21/DESIGN.md']
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Dashboard pages move in up to three layers at once (layout, page wrapper, cards) with different values, numbers count up from 0, and popups, dialogs and rows each move their own way (CAP-12).

**Approach:** Put the values of DESIGN.md, Motion, in one place and make every dashboard page and shared component use them, at every width.

## Boundaries & Constraints

**Always:** One entrance per element. Enter 280ms, close 180ms, exit 140ms, stagger 40ms up to five steps, distance 18px, press 0.97. A page is still within 500ms. The page accepts taps while it enters. With reduced motion, only 140ms fades.

**Never:** Change the look or layout of a page at rest. Touch the landing site or the Add Product form. Add a library.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Open a page | Tap a link | Blocks slide in from the right, one after the other | N/A |
| Go back | Back | Blocks slide in from the left; the scroll position is already right | N/A |
| Stores / Suppliers | Tap the switch | Only the list fades, as today | N/A |
| Tile | Home opens | The real number shows at once | N/A |
| Start Printing or Reject on Home | Tap | The row fades and closes, rows below move up | Undo brings the row back |
| Filter change | Choose a status | The list cross-fades, no stagger | N/A |
| Reduced motion | OS setting on | Fades only: no slide, scale, stagger or drawing of charts | N/A |

</frozen-after-approval>

## Decisions

- Page exit: none. The old page is replaced at once and only the new one moves (user, 2026-12-27).
- Numbers in the status tiles show at once, no count-up (user, 2026-12-27).
- Charts still draw themselves, but in about half a second; ready at once with reduced motion (user, 2026-12-27).

## Code Map

- `src/features/dashboard/motion.ts` -- the only place for values; today `EASE_SOFT`, `staggerDelay` (cap 10), `SLIDE_TRANSITION`
- `src/features/dashboard/DashboardLayout.tsx` -- page entrance by direction, keyed by pathname, 0.4s; bars are rebuilt on every page
- `src/features/dashboard/inPlaceNavigation.ts` -- keep; in-place switches do not move the page
- `DashboardCard`, `StatusBadge` (count-up), `StaggerItem`, `DashboardTable` (`animateRows`), `OrderCardsMobile`, `NotificationListItem` in `src/features/dashboard/components/` -- block entrances, each with its own values
- `ActionSheet` (40px, 0.25s), `Modal` (none), `UserMenu`, `ActionBar` notice (none), `ActionButton` (none), `OrderStatusPill` (none); `supplier/RejectModal.tsx` (blur) -- popups, press, status change
- Extra page `motion.div` in 13 seller and supplier pages and `NotificationsList`, `NotificationDetail` -- remove
- `supplier/NewOrdersMobile.tsx` -- rows that leave
- Recharts lines and bars in SupplierHome, MyStore, SupplierPayments, Billing, FinancePage -- short drawing, off with reduced motion
- `src/main.jsx` -- `MotionConfig reducedMotion="user"` stops movement but not stagger delays

## Tasks & Acceptance

**Execution:**
- [x] `motion.ts` -- add the DESIGN.md values and one shared block entrance (direction, stagger, reduced motion) -- one source
- [x] `DashboardLayout.tsx` and the 15 page wrappers -- stop moving the whole page -- one entrance per element
- [x] Block components -- use the shared entrance; remove the count-up
- [x] Popups, dialogs, menu, Undo message -- enter and close as in DESIGN.md
- [x] `ActionButton`, `OrderStatusPill`, `NewOrdersMobile`, order and notification lists -- press, cross-fade, leaving row, filter change
- [x] Charts -- drawn in about 500ms with one shared setting; ready at once with reduced motion
- [x] `.claude/rules/styling.md` -- replace the motion section and close its open question

**Acceptance Criteria:**
- Given any dashboard page, when it opens, then every block is at its final place within 500ms (the drawing inside a chart may end later) and no element moves twice
- Given reduced motion, when any page, popup or list changes, then no element's position or size animates
- Given any page at rest, when compared with a screenshot from before the change, then it looks the same at 375px and 1280px

## Implementation Notes

- One entrance for every page: `usePageEntrance`, called by `DashboardLayout`. It finds the blocks on screen, sorts them by place (CSS `order` moves cards on phones) and slides each one once. Cards, tiles, tables and rows have no entrance of their own any more. `StaggerItem`, `animateRows` and the tile count-up are gone.
- All other movement comes from `useMotionPresets`, `ListFade` and `useChartDraw`.
- A tapped filter shows the new list with a fade-in; the old list does not stay for a cross-fade, because two lists of different height would jump.
- Rows inside a glass card move with the card. Rows on the page background enter one by one.
- The file of the Add Product form is untouched. It keeps its own step animations, and `DashboardCard` keeps an unused `index` prop only for it.
- The partner map lost its own 0.7s and 1.1s entrances.

**Checks (headless Chrome, production build):** 28 pages at 375 and 1280px look the same at rest as before the change (56 of 56). On the sampled pages (supplier home and orders, admin order) movement ends within 500ms of the tap, no element moves inside another moving one, and nothing overflows sideways. With reduced motion nothing changes position or size. Reject, dispute, connect and password dialogs, filter sheet, profile and status menus, Undo and leaving rows were sampled while moving. `tsc` 11 errors (was 13), lint 16 (unchanged), build passes. Not tested on a real phone. The independent reviewer was skipped, because the user asked for no subagents.

## Verification

**Commands:**
- `npx tsc --noEmit` -- expected: at most 13 errors
- `npm run lint` -- expected: at most 16 problems
- `npm run build` -- expected: passes

**Manual checks (if no CLI):**
- Headless Chrome: sample block positions during entrance, Back, popups and row leaving, with and without reduced motion
