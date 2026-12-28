# Delivery Status

State of the code on branch `feat/dashboard-ux`, 2026-12-27. "Built" means present and checked in a desktop browser at phone size. Nothing has been reviewed by the team, merged, or tested on a real phone. Item numbers refer to EXPERIENCE.md, Changes From Today's Code.

| Capability | State | Missing |
|---|---|---|
| CAP-1 | Built | (nothing known) |
| CAP-2 | Built, finished in story 4 | A rejected order still counts as Issue for the supplier (open question) |
| CAP-3 | Built, checked in story 1 | (nothing known) |
| CAP-4 | Built, checked in story 2 | (nothing known) |
| CAP-5 | Built, checked in story 3 | Contact and Save Note only show a message |
| CAP-6 | Built, finished in story 4 | Search text is not kept after Back |
| CAP-7 | Built, checked in story 2 | (nothing known) |
| CAP-8 | Built, checked in story 1 | (nothing known) |
| CAP-9 | Built, finished in story 5 | (nothing known) |
| CAP-10 | Built in story 7 | Not seen with a phone keyboard |
| CAP-11 | Built (story 8) | Real failures and loading come with the server; removing items has no failed state yet |
| CAP-12 | Built in story 6 | Not seen on a real phone |
| CAP-13 | Partly built | Screen reader check (story 14) |
| CAP-14 | Built | (nothing known) |

Commits: `18861c0` (shell, homes, colors, detail pages, buttons), `4c4ba6c` (Admin Payments), `5d9d9c6` (current demo data). `5d000ac` (filter select, notification actions). Story 1 is done and committed after these; story 12 (one Users item for Admin) was built with it.

Story 2 is done and committed.

Story 3 is done and committed.

Story 4 is done and committed.

Story 5 is done and committed.

Story 6 is done and committed.

Story 8 is done; the user approved it.

Story 9 is done; the user approved it.

Story 10 is done; the user approved it.

Story 11 is done; the user approved it.

Story 13 (seller approves an order) is cancelled by the user: an order goes to the matching supplier automatically.

**Next:** story 14, the check on a real phone. The checklist is in `stories/14-final-check-on-real-phones.md`; the user runs it.

Known gap in the demo data: order pictures are missing, so a placeholder icon is shown.
