---
title: 'Empty and failed states'
type: 'feature'
created: '2026-12-27'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
context: ['{project-root}/_bmad-output/planning-artifacts/ux-designs/ux-3D_Frontend-2026-12-21/EXPERIENCE.md']
---

## Intent

**Problem:** Every action succeeds at once, so nothing shows what a failure looks like. Not-found pages are separate copies, empty texts differ, and charts have no empty state (CAP-11).

**Approach:** One shared way to run an action (change at once, buttons disabled, put back on failure, Try Again), one not-found block, one empty line, and a demo switch in the address that shows each state without a server.

## Boundaries & Constraints

**Always:** A failed message names what failed: "Couldn't accept #0041. Try again." It stays until it is closed, retried or replaced. Typed text (reject reason, dispute, form values) is kept after a failure. The page keeps its size while loading.

**Never:** Change the desktop look at rest. Touch Add Product. Add a library. Build offline support. Let the demo switch work in a production build.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Status action | Accept, next step, reject, assign, dispute, mark paid | Shows the new status at once; its buttons are disabled until the answer; then the message with Undo | N/A |
| Status action fails | `?demo=fail` | Old status returns, also in counts and notifications | "Couldn't … Try again." with a Try Again button |
| Reject or dispute fails | `?demo=fail` | Dialog stays open with the text | Message in the dialog; its button reads Try Again |
| Form save fails | `?demo=fail` | Values stay and still count as unsaved | "Couldn't save your changes." with Try Again |
| Try Again | After a failure | Runs the same action; in the demo it succeeds | N/A |
| Empty list, home card, chart | `?demo=empty` | One Empty Line; figures show 0 without a trend | N/A |
| No match | Filter or search | Existing text and Clear Filter, also on desktop | N/A |
| Wrong address | Unknown order, product, store, supplier, notification or dashboard page | One line and a Back link | N/A |
| Page loading | First visit to a page | See Decisions | N/A |

## Decisions

- While a page loads, the bars stay and a small loader shows in the middle, only after 300ms (user, 2026-12-27).

## Code Map

- `src/features/dashboard/components/ActionBar.tsx` -- message has Undo only; needs Try Again
- `src/features/dashboard/useDashboardForm.ts` -- `onSave` cannot fail
- `src/features/dashboard/components/ListEmpty.tsx` -- list empty line; Clear Filter is phone only
- `src/data/mockOrders.ts` -- status, issue, dispute and assign functions; the undo of each is what a failure uses
- Actions: `supplier/{SupplierHome,SupplierOrders,SupplierOrderDetail}.tsx`, `seller/{OrderDetail,Orders}.tsx`, `admin/{AdminOrderDetail,FinancePage}.tsx`, `NotificationDetail.tsx`
- Not found: copied in order, product, store, supplier and notification details and in the two admin forms
- Charts: `MyStore`, `Billing`, `FinancePage`, `SupplierPayments`, `SupplierHome`
- `src/App.jsx` -- unknown `/dashboard/<role>/x` opens Home; 32 blank fallbacks and 8 `LoadingPage`

## Tasks & Acceptance

- [x] Demo switch and shared action runner
- [x] `ActionBar`, `useDashboardForm`, `FormActions`, reject and dispute dialogs -- failure and Try Again
- [x] Connect the actions in all three roles; dispute from the seller list gets its missing message
- [x] One `NotFound` block, also for unknown dashboard addresses
- [x] One Empty Line for lists, home cards and charts
- [x] Page loading, as decided
- [x] `.claude/rules/dashboards.md` -- how to run an action and show an empty state

**Acceptance:** every matrix row is seen at 375 and 1280px; no sideways scroll at 320px; desktop at rest is unchanged; `tsc` 3 and lint 16 do not grow.

## Implementation Notes

- `src/data/demoMode.ts` reads `?demo=` when the page loads (development only) and keeps it while moving between pages. `sendToServer` is the one place that stands in for a server: 600ms, and with `fail` the first try fails.
- `useDashboardAction` runs an action: `run` for a button (changes at once, put back on failure), `runFromDialog` with `useDialogSubmit` for Reject and Dispute (the dialog stays open until the answer). Only the buttons of the same order wait.
- If the answer comes after the page was left, the failure shows on the page that is open, without Try Again.
- The order functions in `mockOrders.ts` all return an undo that puts back the order and its notifications.
- `NotFound` replaced eight copies. An unknown `/dashboard/<role>/...` address now says "Page not found." instead of opening Home.
- `EmptyLine` is the one empty text. Figures show no trend when this month and last month are both 0.
- Page loading: `lazyPage` and `usePageLoading`. The old page stays, and after 300ms a loader covers it between the bars. `LoadingPage` is left only on `/loading-preview`.
- Home cards and figures have a loading look, shown with `?demo=loading`; real loading comes with the server.
- Status changed from the supplier's orders table (desktop) now shows a message with Undo, as elsewhere.
- Not covered: Undo itself, removing a store, supplier or admin, notification switches and Disconnect have no failed state. A page file that does not load at all shows the router's own error.

**Checks (headless Chrome):** all failed actions with Try Again at 375px, the order page and dispute also at 1280px; 13 wrong addresses at 375 and 1280px; empty accounts in three roles at 320, 375 and 1280px without sideways scroll; page loading at both widths; a production build ignores `?demo=`. At rest, 55 of 56 page views are identical to before and one differs by 34 pixels at letter edges. `tsc` 3, lint 16, build passes. Not tested on a real phone. No independent reviewer, because the user asked for no subagents.
