---
name: 3D-Fly Dashboards
status: final
sources:
  - CLAUDE.md
  - .claude/rules/dashboards.md
  - .claude/rules/styling.md
  - .claude/rules/data.md
  - .claude/rules/naming-and-terminology.md
updated: 2026-12-28
---

# 3D-Fly Dashboards: Experience

> How the Admin, Seller and Supplier dashboards work on a phone. `DESIGN.md` covers how they look. Both win over any mock.
> `[OPEN]` needs a decision. `[ASSUMPTION]` is our best guess without usage data. Both are collected at the end.

## Foundation

Responsive web app. The mobile shell applies below `md`. Desktop keeps its layout; status colors, buttons, detail pages and motion are shared by both. Status tiles keep their original desktop design. The UI system is the existing dashboard kit in `src/features/dashboard/components/`. There is no backend yet: all data is mock data.

**Goal:** a store owner or supplier opens the dashboard on a phone, finishes what is waiting, and understands the app without clutter.

**One visit, same shape for every role:** open, see what is waiting, handle it, leave when it is clear.

### Glossary

| Term | Means |
|---|---|
| Home | The role's first screen. For Seller it is labelled **My Store**. |
| Users (Admin) | Store owners. Today's Users page lists stores, and its Back button says "Back to Stores". The separate Stores page is only a "Coming Soon" placeholder. |
| Suppliers | Print farms. |
| Printing | The label of the `in_production` status. |
| Waiting | An order in Pending or Issue, or a notification that is not Resolved. For Supplier and Admin also Ready, and for Supplier also Accepted. |

## Information Architecture

### Mobile shell

The Bottom Bar holds 3 to 5 items by need. Everything else is in the Profile Menu.

| Role | Bottom Bar, left to right | Profile Menu |
|---|---|---|
| Admin | Notifications, Orders, Users, Home | Payments, Settings, Sign out |
| Seller `[ASSUMPTION]` | Notifications, Orders, Products, My Store | Integration, Billing, Settings, Sign out |
| Supplier `[ASSUMPTION]` | Notifications, Orders, Revenues, Home | Capabilities, Settings, Sign out |

- On mobile, Admin's Users item opens one page for Stores and Suppliers, with a Segmented Control between them. The item stays active in both lists and their detail pages. Desktop keeps two separate pages. The name "Users" may change.
- Page names Payments, Billing and Revenues stay (team lead's decision).
- Not reachable on mobile: Admin Supplier Map and Stores, and the map pages of all roles.

### Home

Same order in every role. Mock: [all three homes](.working/mobile-homes-uniform.html).

| Slot | Admin | Seller | Supplier |
|---|---|---|---|
| 1. Summary Card: how am I doing | Orders This Month, Commissions Collected | Orders This Month, Revenues | Orders This Month, Revenues |
| 2. Status Tiles: what is waiting | Pending, Printing, Ready, Issue | Pending, Printing, Shipped, Issue | Pending, Printing, Issue, Ready |
| 3. Lists to act on | Notifications | Notifications | New Orders, then Notifications |
| 4. Charts and marketing | (none) | Best Seller, Top Platform | Revenues by Date |

Not on the mobile home: Find an Order, Find a Supplier and Recent Orders (Admin), Orders in Production (Seller), In Production (Supplier). All are reachable through Orders.

### Page types

A new page picks a type instead of inventing a layout.

| Type | Pages | On a phone |
|---|---|---|
| List | Orders, Products, Suppliers, Users, Notifications | Filter Select, search, then one card per item. No tables. |
| Detail | Order, Product, Supplier, User, Notification | Back, title and status first; next action second; details after |
| Form | Supplier and store forms, Settings, Capabilities, Integration | A page, never a modal. One column. Save stays visible. |
| Analysis | Payments, Billing, Revenues | Figures, then charts, then tables as rows |

Add Product and Edit Product are desktop only for now; their buttons are not shown on a phone.

## Voice and Tone

| Do | Don't |
|---|---|
| "Notifications", "Sign out" | "Alerts", "Log Out" |
| Name the result: "Accept Order", "Start Printing", "Mark as Shipped" | "Mark as Done" for every step |
| "All clear. Nothing is waiting for you." | "Congratulations!" |
| "No orders with this status." | "No data" |
| "Couldn't accept #0041. Try again." | "Error" |

## Component Patterns

Names match `DESIGN.md`.

| Component | Behavior |
|---|---|
| Top Bar | Fixed. Logo goes to the role's Home. |
| Bottom Bar | Fixed. Home is active only on Home itself; other items stay active on their sub-pages. The Notifications badge counts unseen items and shows "99+" above 99. |
| Profile Menu | Opens from the avatar. Closes on selection, outside tap or Escape. |
| Role Dots | Each dot opens that role's Home. Named for screen readers and on hover ("Admin dashboard"); the current role is marked. On a phone they are in the Top Bar. The one exception to the 44px width, because the dots sit close together. |
| Summary Card | Each figure opens its source page: orders figure to Orders; money figure to Payments, Billing or Revenues. Both figures cover the current calendar month and compare with the previous one. |
| Status Tile | Opens `/dashboard/<role>/orders?status=<key>`. **The number on the tile always equals the number of orders in the list it opens.** A tile showing 0 still opens. |
| Card | "View All" opens the full page. |
| List Row | The whole row is the tap target. |
| Notification Row | Opens the notification. Its strip follows the notification's status and changes when the status does. |
| Order Card | Opens the order. `[OPEN]` Fields per role (team lead). Suppliers never see the store name. |
| New Order Row | Tapping the text opens the order. Accept sets `accepted` at once and offers Undo; the row stays and its buttons become Start Printing. The row leaves when printing starts. Reject asks for a reason first, then the row leaves. Pending orders come before accepted ones. |
| Status Pill | Display only. Status changes happen through a named button on the order page. |
| Filter Select | On phones: the field always shows the current choice; tapping it opens a popup, and choosing an option applies it and closes. Escape or an outside tap closes without a change. Desktop keeps chips. The orders filter is kept in the URL, so Back and refresh keep it. |
| Notification actions | They change the real order. Supplier: the button is the order's next step, and the notification becomes Resolved by itself, also when the order was changed elsewhere. Admin: Assign to New Supplier lists matching suppliers first, then the order waits for the chosen one. Seller: Open Dispute moves the notification to In Progress. All offer Undo. Reject asks for a reason and sets the order to Issue. Admin can also use Mark as Resolved. |
| Segmented Control | Switches the list in place and is kept in the URL. |
| Best Seller Card | Opens the product. |
| Chart Card | Title opens the analysis page. No information that needs hover. |
| All Clear Line | Shown on Home when nothing is Waiting. |
| Modal | Confirmations and short reasons only. |

### Notifications: seen is not handled

Opening the Notifications page marks everything as seen, which clears the badge. That must not clear Home. **Home lists every notification that is not Resolved**, seen or not.

## State Patterns

| Where | State | Treatment |
|---|---|---|
| Home | Loading | Tiles and cards keep their size; loader inside. No count-up from 0, which reads as "nothing waiting". |
| Home | All clear | All Clear Line under the tiles; list cards show their Empty Line |
| Home | New account, no orders | Figures show 0 with no trend line |
| List | Empty | Empty Line |
| List | No match for a filter or search | "No orders with this status." and a Clear Filter link |
| Detail | Not found | One line and a Back link |
| Form | Invalid | Message under the field; focus moves to the first one |
| Form | Saving | Button disabled and labelled "Saving…" |
| Form | Unsaved changes | Confirm before leaving |
| Accept, Reject, status change | In progress | Buttons disabled |
| Accept, Reject, status change | Failed | Status reverts; message with Try Again |
| Chart | No data | Empty Line instead of axes |
| Any | Offline or server error | `[OPEN]` until a backend exists |
| Any | Route loading | `[OPEN]` blank for Admin and Seller today, loading page for Supplier |

## Interaction Primitives

- Tap only. Nothing depends on hover.
- On Home, everything that shows a number or an item opens something.
- Detail pages keep the next action within thumb reach: one fixed button above the Bottom Bar. Rare actions open from "⋯". A status change shows a message with Undo for 8 seconds.
- Back returns to the same list, filter and scroll position.
- Motion never delays work: the page accepts taps while it enters, and a second tap does not wait for an animation to end. Timing and style are in `DESIGN.md`, Motion.
- Not used: carousels, popups for detail pages, long-press, swipe actions.

## Accessibility Floor

Target: WCAG 2.2 AA. Contrast is in `DESIGN.md`.

- Every control is at least 44×44px, including "View All", the filter field, Back and the avatar. Rows are at least 48px.
- Icon-only buttons have an `aria-label`. `title` is not a substitute.
- Modal and Profile Menu: correct role and name, focus moves in, Escape closes, focus returns.
- Status changes are announced ("Order #0041 accepted"), and focus moves to the next row.
- The current Bottom Bar item is marked for screen readers and has a non-color cue. The badge reads "3 unseen".
- Moving to a new page moves focus to its title. Focused items are never hidden behind the fixed bars.
- With reduced motion on, nothing slides, scales or staggers; changes are short fades.
- Each chart has a text summary or a data table.
- Text survives 200% zoom.

**Check before release:** axe on each page type, plus one flow per role with VoiceOver and TalkBack.

## Responsive & Platform

- Below `md`: mobile shell. From `md`: the desktop layout.
- A role gets the mobile shell only when it has an entry in `MOBILE_NAV`. All three roles have one.
- `[OPEN]` Tablets and landscape phones.

## Key Flows

### Flow 1: Dana, store owner, standing in line

1. Dana opens My Store. The Summary Card shows how the month is going.
2. The Issue tile shows 1. She taps it and sees that one order.
3. She opens it, reads what happened, and opens a dispute from the order page.
4. She goes back to My Store and scans Notifications. One says a package is delayed; she opens it and sees nothing is needed from her.
5. She checks the Pending tile: new orders that no supplier has accepted yet.
6. **Climax:** nothing else needs her. She sees her Best Seller on the way down and puts the phone away.

If the dispute fails to send, her text stays in the form with Try Again.

### Flow 2: Yossi, print farm owner, between machines

1. Yossi opens Home. Pending shows 2, and both orders are listed under New Orders.
2. He taps Accept on the first. Pending drops to 1, an Undo message appears, and the row's button becomes Start Printing.
3. He opens the second and sees he has no matching material. He taps Reject and gives a reason. Pending drops to 0.
4. He loads the printer and taps Start Printing on the accepted order. The row leaves and Printing goes up by 1.
5. He returns to Home, taps the Ready tile, opens the order waiting there and taps Mark as Shipped.
6. **Climax:** Pending, Issue and Ready are at 0, and Home says "All clear".

If Accept fails, the row goes back to Accept and Reject with "Couldn't accept #0044. Try again."

### Flow 3: Raz, platform admin, morning check

1. Raz opens Home. Ready shows 3, more than usual.
2. He taps it and finds an order that was printed days ago and never shipped.
3. He opens the order and contacts the supplier.
4. Back on Home, he opens a "No Supplier Found" notification, handles it and marks it Resolved.
5. **Climax:** Issue is at 0, no notification is left on Home, and "All clear" appears.

If a list fails to load, it shows Try Again and Home keeps the last known numbers.

`[ASSUMPTION]` "Needs attention" for Admin is stuck orders and unresolved notifications. Suppliers waiting for approval join when that process exists.

## Changes From Today's Code

Verified in the code on 2026-12-23. Paths are under `src/`. Ordered by value.

**Built on 2026-12-23:** 1, 2, 4, 5, 6, 7 (home), 9, 10, 12 (label and active cue), 15, 8, 11, and 14 for all detail pages. Homes are mobile only; colors apply everywhere. Also built: 2 on Supplier desktop, 3, and 7 on the notification page except Reject. **Still open:** 13, 16, 17, Reject in 7, and the rest of 12.

| # | Change | Where |
|---|---|---|
| 1 | Add Seller and Supplier to `MOBILE_NAV` | `features/dashboard/mobileNav.ts` |
| 2 | Shared Summary Card in all homes. Money and orders filtered by month. Supplier's "This Month" currently sums **all** orders, any date | `pages/dashboard/*/` homes |
| 3 | Mock orders are from April and May 2025, so every "This Month" figure shows 0. Refresh the dates | `data/mockOrders.ts` |
| 4 | Admin tiles: none is tappable, because the handler looks for a "Pending Match" label that does not exist. On mobile, replace Total Orders with Ready; desktop keeps Total Orders | `pages/dashboard/admin/AdminDashboard.tsx` |
| 5 | Supplier tiles: add taps; Printing also counts Accepted orders today and must count only Printing | `pages/dashboard/supplier/SupplierHome.tsx` |
| 6 | Read `?status=` in Admin and Supplier Orders, as Seller does | `admin/OrdersPage.jsx`, `supplier/SupplierOrders.tsx` |
| 7 | Accept, Reject and Start Printing on Supplier home, with accepted orders kept in New Orders. Accept and Reject functions exist but no button calls them. The buttons on the notification page are mock actions only | `SupplierHome.tsx`, `NotificationDetail.tsx` |
| 8 | "Mark as Done" advances one step whatever the status. Name the button after its result | `supplier/SupplierOrderDetail.tsx` |
| 9 | Show unresolved, not unseen, notifications on Admin home, and show the card on mobile | `AdminDashboard.tsx` |
| 10 | Status colors: Shipped to blue and Ready to yellow (done); Cancelled KPI accent to grey (needs a new accent); notification Open to orange and In Progress to blue; notification strip by status instead of type (`NOTIFICATION_REASON_ACCENT`) | `constants/orderStatusConfig.ts`, `StatusBadge.tsx`, `data/mockNotifications.ts` |
| 11 | Status Tile look on mobile only; no count-up under reduced motion | `StatusBadge.tsx` |
| 12 | Bottom Bar: 11px title case, second active cue, "99+", accessible badge | `MobileBottomNav.tsx` |
| 13 | Modal and Profile Menu accessibility; avatar from 36px to 44px | `Modal.tsx`, `UserMenu.tsx` |
| 14 | Remove boxes inside cards; replace teal and inline hex | `admin/UserDetailPage.tsx`, then other detail pages |
| 15 | Share `OrdersListMobile` with Seller and Supplier | `admin/OrdersListMobile.tsx` |
| 16 | Quiet text from zinc-500 and faded white to zinc-400; labels of 9px and 10px to 11px | about 140 lines and 63 labels across dashboard code |
| 17 | Motion as in `DESIGN.md`: page exit, one entrance per element, shared durations in `motion.ts`, no count-up, button press, row leaving a list, reduced motion | `features/dashboard/motion.ts`, `DashboardLayout.tsx`, `StatusBadge.tsx`, the extra `motion.div` in Seller and Supplier pages |

## Open Items

**Decisions**

| # | Question | Who | Recommendation |
|---|---|---|---|
| 2 | Final name of the merged Admin item | Team lead | "Users" for now |
| 3 | Order Card fields per role | Team lead | Keep today's fields until then |
| 4 | Tablet, landscape, offline, route loading | Later | |

**Decided on 2026-12-27:** a rejected order becomes Issue. A new order goes to the matching supplier automatically; the Seller does not approve it. Admin's Users and Suppliers become one item. The Admin money figure is labelled as on desktop, "Commissions Collected". Adding or editing a product is desktop only for now; its buttons are not shown on a phone. Admin gets a "Mark as Resolved" button on a notification.

**Assumptions to check after launch**

- Seller and Supplier Bottom Bar items.
- What "needs attention" means for Admin.
- The next action near the thumb on detail pages.
