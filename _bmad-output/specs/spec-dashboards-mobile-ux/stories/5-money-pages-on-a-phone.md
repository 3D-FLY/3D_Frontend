---
title: 'Money pages on a phone'
type: 'feature'
created: '2026-12-27'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The money pages were not compared with CAP-9, and the Revenues payment history is still a scrolling table on a phone.

**Approach:** Review Payments, Billing and Revenues against CAP-9 and fix what does not match. Show the payment history as rows.

</frozen-after-approval>

## Implementation Notes

**Already matched:** figures first, payouts before the chart on Payments, no sideways scroll at 320 and 375px, 44px targets in the content.

**Fixed, on a phone only:**

- Revenues: payment history is rows with the payment status. A row opens its order.
- Payments: the chart comes before Recent Transactions, as CAP-9 asks.
- Billing: Orders by Product hid half of the product names. It is now a list of bars, each with its name and number. The platform legend is two even columns.
- Charts are 180px high instead of 260px, and use the empty space left of the axis.
- Dates read "27 Dec 2026" instead of "2026-12-27". Labels of 10px were raised.

**Changed at every width:** the supplier order page showed a payout as Paid from Ready, while Revenues counts it only when the order is DONE. Both now use DONE.

**Not changed:** Admin Payments shows a store's payment as Paid from Printing. That is the store paying the platform, not the supplier's payout. Axis text color is story 9.

**Checks:** headless Chrome at 320, 375 and 1280px. `tsc` 13 errors and lint 16 problems, both unchanged; build passes. Not tested on a real phone. The independent reviewer from the workflow was skipped, because the user asked for no subagents.
