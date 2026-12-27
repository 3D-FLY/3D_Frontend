---
title: 'Forms'
type: 'feature'
created: '2026-12-27'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
context: ['{project-root}/_bmad-output/planning-artifacts/ux-designs/ux-3D_Frontend-2026-12-21/EXPERIENCE.md']
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** On a phone, Save sits at the end of long forms, three Settings pages have a Save that does nothing, only one field in one form shows an error, and leaving a page loses changes without a word (CAP-10).

**Approach:** One shared form behaviour (errors, saving, unsaved changes) and one shared Save for phones, used by Settings (3 roles), Capabilities, Integration, and the supplier and store forms.

## Boundaries & Constraints

**Always:** Error under its field, focus on the first one. Save reads "Saving…" and is disabled while saving. Leaving with unsaved changes asks first, also with Back. Fields on a phone are 44px high with 16px text, so iPhone does not zoom in. Every field is tied to its label.

**Never:** Touch Add Product. Change the desktop look at rest. Add a library. Save to a real server: saved values last until reload, like other demo data.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Save, all valid | Changed form | "Saving…", then the message "Changes saved" | N/A |
| Save, invalid | Empty name, bad email | Nothing is saved | Text under each field, first one focused, scrolled clear of the bars |
| Leave with changes | Link, Back, bottom bar | "Discard changes?" with Keep Editing and Discard | N/A |
| Leave without changes | Any link | No question | N/A |
| Value changed and changed back | Same as saved | Counts as no change | N/A |
| Reload or close the tab with changes | Browser | The browser's own question | N/A |
| Failed save | Server later | Out of scope, story 8 | N/A |

</frozen-after-approval>

## Decisions

- On a phone, Save shows above the bottom bar only after something changed. Add / Edit forms for a supplier or store always show it (user, 2026-12-27).

## Code Map

- `src/App.jsx` -- uses `BrowserRouter`; React Router's `useBlocker` needs a data router. Wrap the same routes in `createBrowserRouter` with one catch-all route; paths do not change
- `src/features/dashboard/components/FormField.tsx` -- label not tied to the field, no `type`; the three Settings pages copy its classes
- `src/features/dashboard/components/ActionBar.tsx` -- already gives a fixed phone button and a message; needs a disabled state
- `src/features/dashboard/components/EntityFormPage.tsx` -- only checks an empty name
- `src/pages/dashboard/{seller/Settings.tsx,supplier/SupplierSettings.tsx,admin/SettingsPage.jsx}` -- Save has no action; Change Password closes without checking
- `src/pages/dashboard/supplier/SupplierCapabilities.tsx` -- "Saved successfully." for 2 seconds; 28 controls under 44px on a phone
- `src/pages/dashboard/seller/Integration.tsx` -- the connect dialog is disabled until filled in

## Tasks & Acceptance

**Execution:**
- [x] New shared form hook -- values, errors, dirty, saving -- one behaviour everywhere
- [x] New unsaved-changes dialog and router change -- ask before leaving
- [x] `FormField.tsx`, `ActionBar.tsx` -- label, type, phone size, saving state
- [x] Settings in three roles -- use the kit; one phone Save for the whole page; Change Password checks length and match
- [x] `EntityFormPage.tsx` -- email and phone checks, phone Save
- [x] `SupplierCapabilities.tsx` -- phone Save, 44px controls, printer without a brand or model shows an error
- [x] `Integration.tsx` -- errors under the fields of the connect dialog
- [x] `SettingsPage.jsx` on a phone -- smaller header like the other roles; Admin Users and Roles & Permissions as rows, because both tables are cut off today
- [x] `.claude/rules/dashboards.md` -- how to build a form

**Acceptance Criteria:**
- Given a long form on a phone, when something changed, then Save is visible at any scroll position
- Given an invalid form, when Save is pressed, then the first wrong field has focus and is not behind a bar
- Given unsaved changes, when any link or Back is used, then the page stays until Discard is chosen
- Given desktop, when a page is at rest, then it looks as before

## Implementation Notes

- `useDashboardForm` holds values, errors, saving and unsaved changes. `FormActions` (once per page) shows the phone Save, "Changes saved" and "Discard changes?". `SaveButton` is the desktop one.
- `App.jsx` now uses a data router with one catch-all route. The route list itself did not change.
- Saved values live in `src/data/mockSettings.ts` (Capabilities keeps its own record in the page) until reload. Saving waits 600ms in place of a server.
- Three copies of Change Password became `ChangePasswordDialog`: at least 8 characters, both the same.
- Admin Settings: Profile and Platform are one form, so either Save button saves both. Notification switches and removing an admin apply at once, as they have no Save.
- Capabilities: a printer row nobody filled in is not a mistake; a half-filled one is. A color can now be removed on a phone (the x showed only on hover).
- After saving a supplier or store, the message shows on the page that opens next.
- Leaving a dialog (Change Password, Connect, Invite Admin) with typed text does not ask.
- The Settings password line still shows a demo password behind the eye icon. A real server never returns a password, so this line should go when it is connected.
- The buttons of the connect and password dialogs are always active and explain what is missing.

**Checks (headless Chrome):** each matrix row was run in the three Settings pages at 375 and 1280px; Add Supplier at both; Capabilities, Integration, password and invite at 375px. No sideways scroll at 320 and 375px, no field under 16px text, every field has a label. At 1280px all 28 pages compared look as before at rest; at 375px only the form pages differ. 27 more addresses open as before. `tsc` 3 errors (was 11), lint 16 (unchanged), build passes. Not tested on a real phone or with an on-screen keyboard. The independent reviewer was skipped, because the user asked for no subagents.

## Verification

**Commands:**
- `npx tsc --noEmit` -- expected: at most 11 errors
- `npm run lint` -- expected: at most 16 problems
- `npm run build` -- expected: passes

**Manual checks (if no CLI):**
- Headless Chrome at 320, 375 and 1280px: each row of the matrix in each form, and every route still opens after the router change
