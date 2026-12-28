---
title: 'Final check on real phones'
type: 'chore'
created: '2026-12-27'
status: 'in-progress'
route: 'oneshot'
review_loop_iteration: 0
context: []
---

## Intent

Walk the main flows on a real phone, once per role with a screen reader. Changes last until the page is reloaded.

## Checklist

**Seller, `/dashboard/seller`**
- [ ] Tap the Issue tile, open an order, open a dispute. The keyboard does not cover the text field or the buttons
- [ ] Open a notification and go back with the phone's own Back

**Supplier, `/dashboard/supplier`**
- [ ] Accept one new order, then Undo
- [ ] Reject the other with a reason
- [ ] Start printing an accepted order. Its row leaves
- [ ] Tap the Printing tile, open an order, Mark as Ready, then Mark as Shipped

**Admin, `/dashboard/admin`**
- [ ] Open a "No Supplier Found" notification, Assign to New Supplier
- [ ] Open another notification, Mark as Resolved
- [ ] Users: switch between stores and suppliers

**In every role**
- [ ] No page moves sideways
- [ ] The bottom bar does not cover content or sit under the phone's home line
- [ ] Buttons are easy to hit with a thumb, text is easy to read
- [ ] Settings: tapping a field does not zoom the page; Save shows after a change and is not covered by the keyboard
- [ ] Movement is smooth

**Screen reader (VoiceOver or TalkBack), once per role**
- [ ] The bottom bar reads names and the number of unseen notifications
- [ ] A page change reads the new title
- [ ] The profile menu and one dialog open, read their name and close

## Findings

None yet.
