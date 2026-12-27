# Delivery Status

State of the code on branch `feat/dashboard-ux`, 2026-12-23. "Built" means present and checked in a desktop browser at phone size. Nothing has been reviewed by the team, merged, or tested on a real phone. Item numbers refer to EXPERIENCE.md, Changes From Today's Code.

| Capability | State | Missing |
|---|---|---|
| CAP-1 | Built | Badge above 99, spoken badge text and current-page mark; Users and Suppliers as one item; avatar is 36px, needs 44px |
| CAP-2 | Built | "All clear" line; label "Commissions Collected" |
| CAP-3 | Built | (nothing known) |
| CAP-4 | Built | Reject on Home and the order page already sets Issue |
| CAP-5 | Built, not committed | Reject on the notification page; a way for Admin to resolve; Contact and Save Note only show a message |
| CAP-6 | Built, filter not committed | Add Product and Edit buttons still show on a phone; Clear Filter link; scroll position after Back (the page returns to the top) |
| CAP-7 | Built | (nothing known) |
| CAP-8 | Built | Cancelled accent is still red, should be grey |
| CAP-9 | Mostly built | Revenues payment history is still a scrolling table |
| CAP-10 | Partly built | Saving state, unsaved-changes check and field errors on all forms |
| CAP-11 | Not built | Failure states and Try Again; empty and not-found texts exist only in part |
| CAP-12 | Not built | All of DESIGN.md, Motion (item 17). Some entrances exist with older values |
| CAP-13 | Partly built | Modal and profile menu, focus after a page change, text contrast and small labels (items 13 and 16), screen reader check |
| CAP-14 | Built | (nothing known) |
| CAP-15 | Not built | Everything; open question in SPEC.md |

Commits: `18861c0` (shell, homes, colors, detail pages, buttons), `4c4ba6c` (Admin Payments), `5d9d9c6` (current demo data). The filter select and notification actions are in the working tree only.

Known gap in the demo data: order pictures are missing, so a placeholder icon is shown.
