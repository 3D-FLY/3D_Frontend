---
title: 'Review detail pages and the supplier order flow'
type: 'bugfix'
created: '2026-12-27'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The detail pages and the supplier order flow were built before the spec existed. They were never compared with it (CAP-4, CAP-7).

**Approach:** Check order, notification, product, supplier and store pages, and the supplier flow from Pending to Shipped or Issue, against SPEC.md, DESIGN.md and EXPERIENCE.md, and fix what does not match. Gaps already assigned to later stories stay there.

</frozen-after-approval>

## Implementation Notes

Checked in headless Chrome: the supplier flow and its undo, reassigning and the dispute at 375px; every detail page type for sideways scroll at 320, 375 and 1280px.

**Already matched:** Pending to Shipped works with named buttons only; one skeleton on all detail pages; at most one primary button; no sideways scroll; suppliers see neither the store name nor its price.

**Fixed:**

- Undo: Reject (Home and order page) and Start Printing on Home had none. Home now shows the same Undo message as the order page, for 8 seconds, instead of an Undo button in the row.
- Reject: the reason was thrown away. It is kept on the order (`reportSupplierIssue`) and Admin reads it on the order page.
- Admin could reassign a rejected order only from a notification that happened to exist. The order page now has Assign to New Supplier, with Undo. It shares `assignSupplier.ts` with the notification page.
- Reject popup: a new order says "Reject Order", an accepted one "Report an Issue". It closes at once, so Undo is reachable, and no longer claims a message was sent to Admin.
- A new order no longer offers Printing, Shipped or DONE in the phone menu. Choosing Issue in the desktop status list asks for a reason.
- Seller order page: "Open Ticket" did nothing. It is now Open Dispute, with the same form as the orders list (`DisputeModal`), Undo, and a fixed button on a phone.
- Seller home tiles, orders list and product order history were read once at load and did not follow a status change. They are read on every visit now.
- Notification page: the status is under the title on a phone.
- Long store and supplier names were cut at 320px. Edit is an icon on a phone, and a long title wraps.

**Left for later stories:** Reject on a notification (11); hiding Edit Product on a phone (4); "All clear" (4).

**Open questions:**

- A rejected order stays in the supplier's own Issue count, so Flow 2 and the success signal ("All clear" after a rejection) cannot happen. To settle before story 4.
- The seller's order timeline does not move when the status changes. Not in the spec.

**Checks:** `tsc` 13 errors and lint 16 problems, both unchanged; build passes. Not tested on a real phone. The independent reviewer from the workflow was skipped, because the user asked for no subagents.
