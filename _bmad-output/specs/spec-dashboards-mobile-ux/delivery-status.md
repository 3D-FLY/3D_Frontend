# Delivery Status

State of the code on branch `feat/dashboard-ux`, 2026-12-27. "Built" means present and checked in a desktop browser at phone size. Nothing has been reviewed by the team, merged, or tested on a real phone. Item numbers refer to EXPERIENCE.md, Changes From Today's Code.

| Capability | State | Missing |
|---|---|---|
| CAP-1 | Built | Badge above 99, spoken badge text and current-page mark; avatar is 36px, needs 44px |
| CAP-2 | Built, finished in story 4 | A rejected order still counts as Issue for the supplier (open question) |
| CAP-3 | Built, checked in story 1 | (nothing known) |
| CAP-4 | Built, checked in story 2 | Reject on the notification page (story 11) |
| CAP-5 | Built, checked in story 3 | Reject on the notification page; a way for Admin to resolve; Contact and Save Note only show a message |
| CAP-6 | Built, finished in story 4 | Search text is not kept after Back |
| CAP-7 | Built, checked in story 2 | (nothing known) |
| CAP-8 | Built, checked in story 1 | (nothing known) |
| CAP-9 | Built, finished in story 5 | (nothing known) |
| CAP-10 | Built in story 7 | Not seen with a phone keyboard |
| CAP-11 | Built (story 8) | Real failures and loading come with the server; removing items has no failed state yet |
| CAP-12 | Built in story 6 | Not seen on a real phone |
| CAP-13 | Partly built | Modal and profile menu, focus after a page change, text contrast and small labels (items 13 and 16), screen reader check |
| CAP-14 | Built | (nothing known) |
| CAP-15 | Not built | Everything; open question in SPEC.md |

Commits: `18861c0` (shell, homes, colors, detail pages, buttons), `4c4ba6c` (Admin Payments), `5d9d9c6` (current demo data). `5d000ac` (filter select, notification actions). Story 1 is done and committed after these; story 12 (one Users item for Admin) was built with it.

Story 2 is done and committed.

Story 3 is done and committed.

Story 4 is done and committed.

Story 5 is done and committed.

Story 6 is done and committed.

Story 8 is done; the user approved it.

**Next:** story 9 in `stories.yaml`. Stories 10, 11, 13 (plan first) and 14 follow in order.

Known gap in the demo data: order pictures are missing, so a placeholder icon is shown.
