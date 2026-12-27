---
title: 'Finish homes and lists'
type: 'feature'
created: '2026-12-27'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Homes and lists miss the last pieces of CAP-2 and CAP-6, and phones still show buttons for the desktop-only product form.

**Approach:** Add the "All clear" line and the Admin money label, the Clear Filter link, and the return to the same scroll position. Hide Add Product and Edit Product on a phone.

</frozen-after-approval>

## Implementation Notes

- `AllClearLine` shows under the status tiles when nothing is Waiting, as the EXPERIENCE.md glossary defines it for each role.
- Admin's money figure is "Commissions Collected". It wraps on a phone, so `SummaryCard` keeps the numbers on one line.
- `ListEmpty` replaces the empty text in all lists: "No orders with this status.", "No orders match your search." or "No orders yet." Below `md` it offers Clear Filter, which clears the filter and the search.
- Back in `DetailHeader` is a real step back when the page was opened from its list. `ScrollToTop` remembers the position of each history entry and restores it in the dashboards, also for the browser's Back. Dashboard pages now open at their place at once, without a smooth scroll, on desktop too. The landing site is unchanged.
- Add Product, and Edit in the product menu and page, are hidden below `md`. Opening the form by its address still works.

**Left as is:** search text is not kept after Back, so after a search the list can be longer than it was.

**Open question:** a rejected order still counts in the supplier's Issue, so the line cannot appear after a rejection. The user was asked and put it off until a server is connected.

**Checks:** headless Chrome at 375px for Back in five lists, Clear Filter, and the "All clear" line in all roles (with changed demo data, because the demo always has something waiting); Admin home also at 320px. `tsc` 13 errors and lint 16 problems, both unchanged; build passes. Not tested on a real phone. The independent reviewer from the workflow was skipped, because the user asked for no subagents.
