# Validation Report — 3D-Fly Dashboards

- **DESIGN.md:** `_bmad-output/planning-artifacts/ux-designs/ux-3D_Frontend-2026-12-21/DESIGN.md`
- **EXPERIENCE.md:** `_bmad-output/planning-artifacts/ux-designs/ux-3D_Frontend-2026-12-21/EXPERIENCE.md`
- **Run at:** 2026-12-21
- **Lenses run:** rubric walker, structure, prose, accessibility (four parallel reviewers, all picked by the user)

## Overall verdict

Adequate as a draft, not yet a clean contract. The shell, the status-color grouping and the one-glass-layer decisions are committed and agree with the repo rules. The gaps that will cost rework downstream are these: the home-screen tiles are not fully defined, several terms name more than one thing, many components are specified in only one of the two files, the flows lack failure paths, and several accessibility promises are either unmeasured or already contradicted by the existing code.

Raw reviewer counts, before de-duplication: rubric 39 (0 critical, 6 high, 15 medium, 18 low), structure 20 (0/4/7/9), prose 26 (0/6/13/7), accessibility 19 (0/5/10/4). Many overlap. The consolidated list below merges them. Nothing was critical. Contrast ratios were computed numerically; everything marked "estimated" in the reviewer files was inferred, and nothing was tested on a device or with a screen reader.

## Category verdicts (rubric walker)

- Flow coverage — adequate
- Token completeness — adequate
- Component coverage — thin
- State coverage — adequate
- Visual reference coverage — thin
- Bloat & overspecification — adequate
- Inheritance discipline — adequate
- Shape fit — strong

## Findings by severity (consolidated)

### Critical (0)

None.

### High (10)

**[Structure, Prose, Rubric]** — Seller home order contradicts the "tasks first" posture (EXPERIENCE § Information Architecture, DESIGN § Brand & Style, Do's and Don'ts)
The compact revenue summary is item 1 on Seller home, above the status tiles, while DESIGN says marketing-style figures sit below tasks.
Fix: move the summary below the tiles, or state in DESIGN why a two-figure summary is exempt.

**[Structure, Prose, Rubric]** — The status-tile model is not defined and not consistent (EXPERIENCE § Information Architecture, § Component Patterns, Flows 2 and 3)
Admin's tile list is never given. Supplier has five tiles in the IA table and four in Flow 2. "This Month" is not a status, so `/orders?status=<key>` cannot serve it, and the Admin attention items (stuck orders, suppliers awaiting approval, unread notifications) are not order statuses either. The rubric reviewer also found that the `status` filter exists only in Seller Orders, not in Supplier or Admin Orders, and that Admin's only clickable tile today is "Pending Match", which goes to `/admin/matching`.
Fix: add an Admin tile list, name each tile's target route, say what "This Month" opens, state how an odd tile count lays out, and add the filter to Supplier and Admin Orders in the code-delta list.

**[Prose, Structure, Rubric]** — Terms name more than one thing (EXPERIENCE § Shared mobile shell, § Component Patterns; DESIGN § Components)
Users, Stores and Suppliers overlap, and "Partners" adds a fourth term. Seller's bar has "My Store" but no "Home", while the rules and flows say "Home". "Status tile" and "KPI tile" name one component, and "Order list on mobile" and "Tappable row" overlap. "Tile", "badge" and "pill" blur. 
Fix: add a short glossary, say that My Store is Seller's home route, define whether Users = Stores, and pick one name per component for both files.

**[Rubric]** — Component coverage is thin (both files)
Components with a row in only one file: Profile menu, Notification item, Filter bar, Role switch, Detail page, Supplier new-order card, charts, `Modal` (EXPERIENCE only); Card, Figure row, Compact summary, Best Seller, Status pill, Top bar, `ActiveBadge` (DESIGN only). Charts have no visual or behavioral rule.
Fix: add the missing rows, each with a real rule. Cite `styling.md` for the Recharts defaults.

**[Rubric, Prose]** — Flows have no failure path, and two cannot reach their climax (EXPERIENCE § Key Flows)
Flow 2 never advances an order to Printing and never resolves an Issue, yet its climax says Pending and Issue read zero. Flow 3 "resolves it" names no action. Flow 1 depends on an open question (what "approve" means for a Seller). Reject's resulting status is unstated.
Fix: add one failure line per flow, a step that advances an order, the resolve action, and the Reject status key.

**[Rubric]** — State Patterns is one global table (EXPERIENCE § State Patterns)
No per-surface walk is possible. Missing: form validation and save failure, Accept/Reject in flight, empty filter result, empty chart data, map loading and failure, disabled state.
Fix: convert to surface × state rows or add the rows.

**[Accessibility]** — Contrast: no target is stated and two specified colors fail AA (DESIGN § Colors, Components "Empty section")
`ink-tertiary` #71717A is 2.83:1 on glass, 3.29:1 on the page and 3.60:1 on the bar. `status-inactive` is the same hex, and used as text it fails too (code uses #A1A1AA for Cancelled text and #71717A only for the dot). Red "Issue" text on its tinted pill is 4.28:1. The mock's pills are 3.31:1. Passing: primary 13.68, secondary 5.34, brand green 6.09 on glass, and the other five status colors.
Fix: use `ink-secondary` for all text; split `status-inactive` into text and dot tokens; use red-300 on the pill or drop the tint; state WCAG 2.2 AA as the target.

**[Accessibility]** — Existing components fail items the Floor lists as "not checked" (EXPERIENCE § Accessibility Floor; `Modal.tsx`, `UserMenu.tsx`, `EntityCard.tsx`, `StatusBadge.tsx`)
`Modal` has no dialog role, label, focus trap, Escape or focus return, and its close icon is about 18px with no name. `UserMenu` has no Escape, no `aria-expanded`, no focus management, a 36px avatar and about 40px items. Icon-only buttons use `title` only (`EntityCard` buttons are 32px; several Back buttons). The count-up animation in `StatusBadge` ignores reduced motion.
Fix: turn the "[OPEN]" items into requirements with named components, and add a delta list for these fixes.

**[Accessibility, Prose]** — The chart text-alternative claim is unverified and probably false (EXPERIENCE § Accessibility Floor)
The home screens show totals, not per-platform or per-date values, and the axis tick color is 2.83:1.
Fix: require a hidden data table or a labelled summary per chart, and use #A1A1AA for ticks.

**[Structure, Prose]** — Open Items is out of sync with the body tags (EXPERIENCE § Open Items)
Tags in the body missing from the list: Tablet, Modal and profile-menu focus, "99+", All clear, one-handed actions, Flow 2 status change, Flow 3 "needs attention", DESIGN's 10px label. Item 9 is a verification note, not a decision. One `[OPEN]` is resolved by its own sentence. The Seller bar is an assumption but unmarked.
Fix: regenerate the list from the tags, split `[OPEN]` from `[ASSUMPTION]`, and drop the resolved item.

### Medium (consolidated, 15)

**[Inheritance, Prose, Structure]** — Status colors: "already used" vs target state, and two sources of truth (DESIGN § Colors, frontmatter; EXPERIENCE Open Item 3)
Fix: say the table is the target, name the changes (Shipped, Ready, Cancelled accent), mark frontmatter hexes provisional, name one canonical file.

**[Inheritance]** — Notification statuses do not match the real model (DESIGN § Colors)
The table lists "New notification" under action/orange. `mockNotifications.ts` has `open` (red today), `in_progress` and `resolved`.
Fix: map the three real values and list the map changes in the code-delta list.

**[Prose]** — Top bar token conflict (DESIGN § Colors vs frontmatter)
Text says fixed bars use `surface-bar`, the frontmatter gives the top bar `surface-page`.

**[Prose]** — Ambiguous phrases: "at most one glass layer", two greens (brand and status-done), "waiting for my action" for a Seller, "Figure row" vs "Compact summary card"
Fix: define each once. "Layer" = no glass nested inside glass; state that the two greens are separate tokens.

**[Structure]** — Rules are repeated in 3–5 places, and there is no consolidated list of changes from today's code
Fix: one owner per rule; add a "Delta from current code" list with file pointers.

**[Rubric]** — Visual references are weakly linked (DESIGN § Components, EXPERIENCE)
Both mocks sit in a trailing line only. The options mock is superseded and unlabelled. The combo mock uses "Alerts" and "Delivered", colors Printing yellow, and uses Tailwind-500 hexes that fail contrast.
Fix: link inline where each applies, mark the options mock superseded, correct or disclaim the mock labels and colors.

**[Accessibility]** — Bottom bar: active state by hue only (1.14:1 between active and inactive), labels likely truncated with 5 items (estimated), unread badge has no accessible text and no 99+ cap in code
Fix: add a non-color cue, measure at 320 and 360px, add `aria-label` with the unread count.

**[Accessibility]** — Supplier Accept/Reject has no accessibility behavior
Needs 44px targets with spacing, a live-region message, focus handling after the row leaves, and confirm or undo for Reject.

**[Accessibility]** — Filter chips and the Admin segmented control lack semantics and a non-color selected state; hairline borders are 1.37:1; hidden chips at 320px are not discoverable

**[Accessibility]** — Fixed 56px and 64px bars can obscure focus; no scroll-padding, route-change focus rule, landscape or zoom statement

**[Accessibility]** — Very small text (10–11px, in px units, uppercase) and "View all" links with no minimum target (about 12–16px high in the mock)

**[Accessibility, Prose]** — The Floor cannot be tested as written
It names no WCAG level, method or per-component criteria, says "nothing measured" while claiming the bottom bar is "already true" at 44px, and omits landmarks, form errors and unread announcements.

**[Rubric, Structure]** — Design tokens are thin
`status-pill` has only a radius; KPI tile, Compact summary, Best Seller and Empty section have no tokens; `tap-target-min` is unused while `row-tappable` hard-codes 48px; the `rgba()` values need a note and a resolved equivalent.

**[Structure, Prose]** — "Everything on a home screen is tappable" is written twice and contradicts the charts, Best Seller and the summary, which name no target

**[Prose]** — Marker and wording hygiene
`[OPEN]` used for something verified; `[ASSUMPTION]` used for a rationale; "owner", "team lead" and "team" used for decision makers; "spine" used for both files; `/orders` links omit the `/dashboard/<role>` prefix.

### Low (about 30 across the four reports)

Pixel values duplicating tokens; Decisions Log duplicating the memlog; legacy "DONE" casing in the status table; sources do not list `naming-and-terminology.md`; `status-inactive` and `ink-tertiary` share a hex; "marketing area" undefined; "Printing" vs "Production" naming; email line in `UserMenu` at 3.81:1; permission and role-guard states; Admin has no mobile Map page; mock covers Admin only. See the individual reviewer files for the full list.

## Not verified

- Contrast ratios were computed. Everything else marked "estimated" in the reviewer files was inferred from code or spec text.
- No screen-reader or device testing was done.
- Not checked: the `/admin/matching` route, and whether Accept/Reject updates status in place.

## Reviewer files

- `review-rubric.md`
- `review-structure.md`
- `review-prose.md`
- `review-accessibility.md`
