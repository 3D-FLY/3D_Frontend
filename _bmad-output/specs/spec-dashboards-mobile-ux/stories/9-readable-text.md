---
title: 'Readable text'
type: 'feature'
created: '2026-12-27'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Quiet text in the dashboards is too weak to read (down to 1.8:1), and some labels are 9px or 10px.

**Approach:** Lift quiet text to the contrast in DESIGN.md (4.5:1) and raise labels to 11px or more.

</frozen-after-approval>

## Implementation Notes

- Quiet text, placeholders and chart labels are zinc-400; zinc-300 on lighter boxes inside a card.
- Labels of 9px and 10px are 11px.
- Colors and label sizes change at every width, as item 16 lists all dashboard code. The layout stays.
- Order timeline: finished steps are brighter than coming ones.
- Integration: "Coming Soon" fades the logo and the box, not the text. Connected uses the healthy status green; Disconnect is a lighter red.
- Products on desktop: the row is slightly darker, so the green price is readable.
- Status menus: options that are not chosen are less faded.
- `FooterSlim` is shared with the landing site; its copyright line is slightly lighter there too.

**Not changed:** decorative icons, disabled controls, and the shared upload box in Add Product, which has 8px text on a phone (the form is desktop only).

**Checks:** headless Chrome, contrast and size measured on 41 page addresses at 375 and 1280px and in 11 open dialogs, menus and messages; no real failure is left except the upload box above. Not measured: steps 2 and 3 of Add Product, the Connect Store dialog. Page heights against the old build at 320, 375 and 1280px: at most 10px taller, no sideways scroll, no newly cut text. `tsc` 3 errors and lint 16 problems, both unchanged; build passes. Not tested on a real phone. The independent reviewer from the workflow was skipped, because the user asked for no subagents.
