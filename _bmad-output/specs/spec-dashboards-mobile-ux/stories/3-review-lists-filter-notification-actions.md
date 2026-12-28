---
title: 'Review lists, filter select and notification actions'
type: 'bugfix'
created: '2026-12-27'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The lists, the filter select and the notification actions were built before the spec was finished. They were never compared with it (CAP-5, CAP-6).

**Approach:** Check them for all three roles against SPEC.md, DESIGN.md and EXPERIENCE.md, and fix what does not match. The user asked to focus on how things look, since no server is connected yet. Gaps already assigned to later stories stay there.

</frozen-after-approval>

## Implementation Notes

Checked in headless Chrome: every list at 320 and 375px, seller Orders and Notifications at 1280px, and the filter after Back in all roles.

**Already matched:** one card per item, the filter popup, no sideways scroll. Notification actions and their Undo were checked in story 2.

**Fixed:**

- Back from an order or a notification opened the unfiltered list. It now returns to the same filter (`useOpenFromList`, read by `DetailHeader`). The notification type filter is in the URL (`?type=`).
- Page titles were uppercase for Seller and Supplier and title case for Admin. On a phone all are title case; desktop is unchanged (`md:uppercase`).
- Notification rows on a phone read like the rows on Home: title case, chevron, and a visible status label under the text.
- Products: the search was a small 34px field next to the heading. It is full width like the other lists, and the cards share their surface and spacing.
- Stores and Suppliers: search and card buttons are 44px. The arrow button is hidden on a phone, because the card itself opens the page.

**Left for later stories:** Clear Filter, scroll position after Back, hiding Add Product (4); "Mark as Resolved" and Reject on a notification (11); quiet text contrast (9); avatar size (10). Search text is not kept after Back. A dispute sent from the seller orders list closes without a message (8).

**Checks:** `tsc` 13 errors and lint 16 problems, both unchanged; build passes. Not tested on a real phone. The independent reviewer from the workflow was skipped, because the user asked for no subagents.
