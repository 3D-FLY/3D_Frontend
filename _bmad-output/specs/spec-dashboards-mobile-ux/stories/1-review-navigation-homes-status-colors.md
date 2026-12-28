---
title: 'Review navigation, homes and status colors'
type: 'bugfix'
created: '2026-12-27'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Navigation, homes, tiles, status colors and demo dates were built before the spec existed. They were never compared with it (CAP-1, CAP-2, CAP-3, CAP-8, CAP-14).

**Approach:** Check all three roles at 320, 375 and 1280px against SPEC.md, DESIGN.md and EXPERIENCE.md, and fix what does not match. Gaps already assigned to later stories stay there.

</frozen-after-approval>

## Implementation Notes

Checked in headless Chrome at 320, 375 and 1280px: every bottom-bar and profile-menu item, every home tile against the list it opens, home block order, sideways scroll. Colors were checked by searching the code. Demo dates were checked earlier for five future dates and not rechecked here.

**Already matched:** all pages reached within two taps; tile counts equal the filtered lists, including 0; block order; no sideways scroll; no JavaScript errors.

**Fixed:**

- Bottom bar: "Notifications" was cut at 320px for Admin. Fixed by the merged Users item (below), with four equal items.
- Admin home: notifications were read once at load, so a handled one stayed on Home until a refresh. Now read each time Home opens.
- Payment status: Pending was yellow for Seller and Supplier and orange for Admin. All use the new `PaymentStatusPill` (Pending orange, Paid green, Failed red).
- Cancelled accent is grey. Connection Error is red. Supplier "Unavailable" is grey. "Open Dispute" in the Seller order menu is red.
- Stores page: teal replaced by brand green, plan pills neutral.
- Store and supplier cards: badges overlapped the action icons on narrow phones. Cards now grow with their content.

**Changed after the user's review:**

- Desktop tiles are back to their original design (number in a box, label under it, original sizes), and Admin desktop shows Total Orders again. The new tile is mobile only.
- Admin mobile: one Users item opens Stores and Suppliers with a switch. Story 12 was built here at the user's request. Desktop keeps two pages.
- The bottom bar line and the switch slide softly to the new item (`SlidingIndicator`). Leaving a home page for the first time made the bars disappear for a moment; fixed with a Suspense wrapper on the home routes.
- The Stores / Suppliers switch no longer replays the page entrance: only the list fades.

**Left for later stories:** "All clear" line and "Commissions Collected" label (4); tile count-up (6); badge above 99, spoken badge text, avatar size (10).

**Open question, for story 5:** when an order counts as Paid differs by page. Supplier order page: from Ready. Supplier Revenues: only when DONE. Admin Payments: from Printing. Not changed here.

**Checks:** `tsc` 13 errors and lint 16 problems, both unchanged; build passes. Not tested on a real phone. The independent reviewer from the workflow was skipped, because the user asked for no subagents.
