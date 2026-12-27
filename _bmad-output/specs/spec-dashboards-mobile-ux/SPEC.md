---
id: SPEC-dashboards-mobile-ux
companions:
  - ../../planning-artifacts/ux-designs/ux-3D_Frontend-2026-12-21/DESIGN.md
  - ../../planning-artifacts/ux-designs/ux-3D_Frontend-2026-12-21/EXPERIENCE.md
  - delivery-status.md
sources: []
---

> **Canonical contract.** This SPEC and the files in `companions:` are the complete, preservation-validated contract for what to build, test, and validate. Source documents listed in frontmatter are for traceability — consult them only if you need narrative rationale or prose color this contract intentionally omits.

# 3D-Fly Dashboards: Mobile UX

## Why

A pain to solve. Store owners, print-farm suppliers and the platform admin check their work on a phone, in short visits: standing in line, between machines, on a morning check. The dashboards were built for desktop, and each role looked and behaved differently. On a phone, each of them must be able to open the app, finish what is waiting, and leave.

## Capabilities

- **CAP-1**
  - **intent:** Every role can reach its main pages on a phone from a fixed bottom bar, and the rest from a profile menu.
  - **success:** At 320px and 375px every page listed for the role in EXPERIENCE.md, Mobile shell, opens within two taps, with no sideways scroll.
- **CAP-2**
  - **intent:** Every role can see on Home how the month is going and what is waiting, in the same order of blocks.
  - **success:** All three homes show the summary card, four status tiles, lists to act on, then charts, as in EXPERIENCE.md, Home. When nothing is waiting, Home says "All clear".
- **CAP-3**
  - **intent:** Every role can go from a number to the orders behind it.
  - **success:** For every tile, the number equals the number of orders in the list it opens, including 0.
- **CAP-4**
  - **intent:** A supplier can move an order through its steps, or reject it with a reason, from Home, the order page and its notification.
  - **success:** A rejected order becomes Issue, so Admin can reassign it. An order goes from Pending to Shipped using only buttons named after their result; each status change can be undone, and tiles and lists follow it.
- **CAP-5**
  - **intent:** Every role can act on a notification and see whether it was handled.
  - **success:** Acting on a notification changes the real order or the notification status and offers Undo. A notification leaves Home only when it is Resolved, not when it is seen. Admin can also resolve one by hand with "Mark as Resolved".
- **CAP-6**
  - **intent:** Every role can find an item in a list on a phone.
  - **success:** Lists are cards with search and a select-style filter. After opening an order and going Back, the same filter and scroll position return. An empty result offers Clear Filter.
- **CAP-7**
  - **intent:** Every role can read any detail page the same way: what it is, its status, the next step, then the details.
  - **success:** Order, notification, product, supplier and store pages follow the Detail type in EXPERIENCE.md, with at most one primary button, reachable by thumb.
- **CAP-8**
  - **intent:** Every role can tell what a status means from its color and label.
  - **success:** Each status color has the single meaning listed in DESIGN.md, Colors, on every page, and never appears without a label.
- **CAP-9**
  - **intent:** Every role can follow its money on a phone.
  - **success:** Payments, Billing and Revenues show figures, then charts, then tables as rows (Payments puts payouts to act on before its chart), with no sideways scroll at 320px.
- **CAP-10**
  - **intent:** Every role can fill in a form on a phone without losing work.
  - **success:** Save stays visible, errors appear under their field and the first one gets focus, saving shows "Saving…", and leaving with unsaved changes asks first.
- **CAP-11**
  - **intent:** Every role gets a clear message when there is nothing to show or an action fails.
  - **success:** Each empty, not-found and failed state in EXPERIENCE.md, State Patterns, can be shown on demand; a failed action restores the previous status and offers Try Again.
- **CAP-12**
  - **intent:** Every role can follow page changes, popups and list changes through short, consistent motion.
  - **success:** Every case in DESIGN.md, Motion, uses the listed values; a new page is still within 500ms; with reduced motion on, nothing slides or scales.
- **CAP-13**
  - **intent:** People who use a screen reader, keyboard, zoom or reduced motion can complete every flow.
  - **success:** No axe violations on each page type, and one flow per role completed with VoiceOver and with TalkBack.
- **CAP-14**
  - **intent:** Someone presenting the demo sees current data on any day.
  - **success:** Whatever today's date is, the newest orders are from today, none is in the future, and earlier months have orders to compare with.
- **CAP-15**
  - **intent:** A seller can approve a new order.
  - **success:** The seller approves a waiting order from Home or the order page with one tap and can undo it. The supplier sees the order only after that.

## Constraints

- Improve what exists: brand, dark glass look, turtle and page names stay. New screens reuse the kit in `src/features/dashboard/components/`.
- There is no backend. All data comes from `src/data/`, and changes last until the page is reloaded.
- Suppliers never see the store name or the price the store charges.
- Status labels and colors come only from `src/constants/orderStatusConfig.ts`.
- The phone layout applies below `md` and is switched with CSS, not JavaScript.
- A change adds no new TypeScript or lint errors to the baseline (13 and 16 on 2026-12-23).
- Code already built is the starting point for its story: it is reviewed against the capability, not written again.

## Non-goals

- A new desktop layout. Desktop shares only colors, buttons, detail pages and motion; its status tiles keep their original design.
- A server, real payments, real messages to sellers or suppliers.
- Maps and the Admin Stores page on phones.
- Tablet and landscape layouts, and offline use.
- Renaming pages or merging duplicate routes.
- Adding or editing a product on a phone. The form stays on desktop only; on a phone its buttons are not shown.

## Success signal

- On a phone, a supplier with two pending orders opens Home, accepts one, rejects the other with a reason, ships an order that is ready, and sees "All clear". No page scrolls sideways and no step needs a desktop.

## Assumptions

- The Seller and Supplier bottom bar items are a best guess without usage data.
- The merged Admin item is called "Users", because it holds everyone who uses the app; the name may change.
- Order cards keep today's fields until the team lead decides.
- Seller approval may change later.
- Editing a product uses the same page as adding one, so it is desktop only too.
- For Admin, "needs attention" means stuck orders and unresolved notifications.
- Charts appear with their card and are not drawn step by step.
- The next step near the thumb on detail pages suits real use; check after launch.

## Open Questions

- What does an order show to the seller and to Admin before and after the seller's approval (CAP-15)? Settled in the plan of story 13.
- Which fields does an order card show per role (CAP-6)?
- Final name of the merged Users and Suppliers item (CAP-1).
