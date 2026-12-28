---
title: 'Accessible menus, popups and navigation'
type: 'feature'
created: '2026-12-27'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Popups and menus could not be used with a keyboard or a screen reader, focus was lost after a page change, and some controls were too small to tap.

**Approach:** Give dialogs, menus, the bottom bar and page changes correct focus, keyboard and spoken labels, and 44px tap areas on phones. Keep the look at rest.

</frozen-after-approval>

## Implementation Notes

- `Modal` and `RejectModal`: named dialogs; focus moves in, stays in, and returns; Escape closes. On touch the dialog gets focus, not the field, so the phone keyboard stays closed.
- `useMenu`: profile, order, product, status and printer brand menus work with arrows, Home, End, Escape and Tab. Status options used `onMouseDown`, which a keyboard never sends.
- `usePageFocus`: focus goes to the page title after a page change. The Stores / Suppliers switch keeps it.
- New Orders on the supplier home: after Accept, Reject or Start Printing focus goes to the same order or the next one.
- `useKeepFocus`: a button disabled during its action gets focus back.
- Bottom bar and bell: "99+" above 99, spoken as "3 unseen".
- Tap areas of 44px: avatar, View All, dialog close, switches. The avatar still looks 36px.
- Charts read as one sentence with their numbers (`ChartText`).
- Also: labels for icon buttons, search, city, upload and the social links; one `h1` on every page; Enter on a button inside a table row no longer opens the row.

**Changed outside the dashboards:** names for the footer links and the upload field, and `useModalBehavior` now counts text areas. Nothing visible.

**Known gaps:** the remove mark on a color in Capabilities overlaps its neighbours, so its area is under 44px. Supplier Map has small controls; it has no place in the phone navigation. "99+" was not seen with real data.

**Checks:** headless Chrome. axe on 41 page addresses at 375 and 1280px and in open dialogs and menus: no violations. Keyboard flows with real key presses: profile, order, product, status and brand menus, dispute, reject, password, unsaved changes, filter, page change, Back, the Users switch. No focused item is hidden behind the bars. At rest against story 9: 55 of 56 page views identical, one differs at letter edges. `tsc` 3 errors and lint 16 problems, both unchanged; build passes. Not tested with a real screen reader or phone (story 14). The independent reviewer from the workflow was skipped, because the user asked for no subagents.
