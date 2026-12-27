---
title: 'Reject and Mark as Resolved'
type: 'feature'
created: '2026-12-27'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Reject on a supplier notification only showed a message, and Admin could not close a notification that has no order action.

**Approach:** Reject asks for a reason and sets the order to Issue, as on Home and the order page. Admin gets "Mark as Resolved".

</frozen-after-approval>

## Implementation Notes

- Supplier: Reject Order on a new order opens `RejectModal`. The order becomes Issue with the reason, the notification becomes Resolved, and the message offers Undo.
- Admin: Mark as Resolved on every notification that is not resolved. It is the main green button when nothing else fits (Shipping Delay, Missing Data), and a quiet one next to Assign to New Supplier. The order does not change. Undo brings the old status back.
- `RejectModal` moved to `src/features/dashboard/components/`, because a shared page uses it now.
- When the main button disappears after its action, focus goes to the page title (also on the supplier order page).

**Not changed:** Contact and Save Note only show a message until a server exists. A rejected order still counts in the supplier's Issue. A rejection does not create a new Admin notification; Admin sees it in the order.

**Checks:** headless Chrome with real key presses at 320, 375 and 1280px: reject, undo, resolve, undo, a resolved notification leaves the Admin home, failure and Try Again keep the text, no sideways scroll. `tsc` 3 errors and lint 16 problems, both unchanged; build passes. Not tested on a real phone. The independent reviewer from the workflow was skipped, because the user asked for no subagents.
