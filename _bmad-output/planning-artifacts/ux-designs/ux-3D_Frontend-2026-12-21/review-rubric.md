# Spine Pair Review — 3D-Fly Dashboards

## Overall verdict
Adequate as a draft, not yet a clean contract. The identity, shell and status-color decisions are committed and consistent with the repo rules. Several load-bearing gaps remain for architecture and story-dev: component names and coverage differ between the two files, no contrast targets are stated, a few state and flow paths are missing, and some claims about current code are stale or inaccurate. None of the gaps block the Admin shell work. They will cause rework on Seller and Supplier.

## 1. Flow coverage — [adequate]
Checked: `sources` frontmatter for UJ/requirement names, then each Key Flow for a named protagonist, numbered steps, a climax beat and a failure path.

### Findings
- **[high]** No flow has a failure path, though failure applies. Supplier Accept/Reject (what Reject sets the order to, and what happens if the action fails) and a failed order or tile load are not covered (EXPERIENCE Flow 2 steps 2 and 3; Component Patterns "Supplier new order"). The Quill example always states a failure line. *Fix:* add one failure line per flow, and state the order status that Reject produces, using keys from `orderStatusConfig.ts`.
- **[high]** The Supplier flow cannot reach its stated climax. Step 3 only opens an Issue order and never resolves it, yet the climax says "Pending and Issue tiles read zero" (Flow 2 steps 3 and 5). Accepted orders land in `accepted` and the Supplier home has no Accepted tile (IA table, Supplier row 1: Pending, Printing, This Month, Issue, Ready). The flow never moves an order from Accepted to Printing, though its title is "advances orders". *Fix:* add a step that advances an order to Printing, resolve or exclude Issue from the climax, and decide where Accepted orders surface.
- **[medium]** Tile lists differ between sections. IA lists five Supplier tiles including "This Month", while Flow 2 step 1 lists four without it. "This Month" is not a status, so the rule `/orders?status=<key>` has no key for it (Component Patterns "Status tile"). *Fix:* state what "This Month" opens, or drop it from the tile set.
- **[medium]** Flow 1 step 4 depends on an `[OPEN]` item ("what approve means for a Seller"), so the Seller flow is incomplete as a contract (Flow 1; Open Items 4).
- **[medium]** The "all clear" climax is shared by all three flows, but its state is only an `[ASSUMPTION]` (State Patterns "All clear"). There is no visual spec for it in DESIGN and no rule for what counts as clear when a role has no alarm tiles. *Fix:* promote it to a decision and add it to DESIGN Components.
- **[low]** `sources` lists only CLAUDE.md and the rules files, so there are no UJ or requirement names to verify against. Flow names are the spec's own. This is acceptable for an improvement task but means no traceability.
- **[low]** Admin Flow 3 step 3 ("resolves it") has no concrete resolve action. Notification statuses are `open`, `in_progress` and `resolved` in `mockNotifications.ts`.

## 2. Token completeness — [adequate]
Checked: every frontmatter token, every `{path.to.token}` reference (DESIGN prose and components; EXPERIENCE), hex on colors, and contrast targets.

All references resolve: `colors.surface-glass`, `border-hairline`, `surface-page`, `surface-bar`, `brand-green`, `ink-*`, `typography.figure`, `rounded.card`, `rounded.md`, `rounded.full`, `spacing.4`, `spacing.6`, `spacing.3`, `spacing.top-bar-height`, `spacing.bottom-bar-height`, `components.card-glass`, `components.bottom-bar` and `components.top-bar`. No dangling references.

### Findings
- **[high]** No contrast targets appear anywhere in DESIGN.md. EXPERIENCE Accessibility Floor says "Visual contrast lives in DESIGN.md" and nothing is measured. Load-bearing pairs: `ink-tertiary` `#71717A` on `#222222` (roughly 3.3:1 by my estimate, below 4.5:1 for 13px empty-state text); `ink-secondary` on glass; 10px `nav-label` on `surface-bar`; the status colors on glass. *Fix:* state a target (4.5:1 for text, 3:1 for icons) and record measured ratios, or change `ink-tertiary` use to non-essential text only.
- **[medium]** `surface-glass` is `rgba(149,149,149,0.10)` and `border-hairline` is `rgba(255,255,255,0.10)`, not hex. Downstream code mirrors the spine, and the effective color depends on the page behind it. *Fix:* keep the rgba (it matches the code) but add the resolved opaque equivalent over `surface-page`, or add a `note` field.
- **[medium]** The `components` block is thin against the prose. `status-pill` has only `rounded`, with no text, border, background or typography tokens. There are no entries for KPI tile, compact summary card, Best Seller card, tappable-row typography, or empty section. `figure-row` has no label token (the figure label is "small uppercase", but `section-label` is defined as "above flat sections"; the mock uses 10px with 0.08em, which is a different style). *Fix:* add `figure-label` typography and pill/tile component tokens.
- **[low]** `status-inactive` and `ink-tertiary` are both `#71717A`. This is intentional but unstated. `row-tappable.minHeight: 48px` is a raw value while `tap-target-min` (44px) exists as a token. Typography tokens have no `lineHeight`.
- **[low]** DESIGN says the status hexes are the Tailwind 400 shades. I verified this except `status-inactive`/`status-queued`, which are zinc-500 and yellow-400. The statement "Status hexes are the Tailwind 400 shades" is slightly off for the grey (500).

## 3. Component coverage — [thin]
Checked: component names across both files against DESIGN Components rows and EXPERIENCE Component Patterns rows.

### Findings
- **[high]** The same component has two names. DESIGN says "KPI tile (`StatusBadge` in `StatusBadgeGrid`)", EXPERIENCE says "Status tile". EXPERIENCE says "Order list on mobile" / "OrdersListMobile pattern", DESIGN says "Tappable row" with a note about one glass card per order. *Fix:* pick one name per component and use it in both files (also in IA tables and flows).
- **[high]** Components that appear in only one file. EXPERIENCE-only (no DESIGN Components row): Profile menu (and `UserMenu`), Notification item, Filter bar, Role switch (the segmented control appears only in DESIGN Shapes), Detail page, Supplier new-order card, `SectionLoader`, `Modal`, the charts (Top Platform, Revenues by date). DESIGN-only (no EXPERIENCE rule): Card (`DashboardCard`), Figure row, Compact summary card, Best Seller card, Tappable row (Interaction Primitives states a rule but not as a row), Status pill, Top bar (only the profile menu), Empty section (covered under State Patterns), `ActiveBadge`. *Fix:* add the missing rows. Each needs a real rule (for example, what Figure row tap does, and how Best Seller behaves on tap).
- **[medium]** Charts are specified in neither file beyond one accessibility line. The mobile Top Platform and Revenues charts are on the home order but have no visual rule (height, legend, axis on 340px) or behavior. The Recharts rules exist in `styling.md`; the spine could cite them as inherited.
- **[low]** `Marketing area` is used as a layout concept in IA and Decisions but not defined as a component.

## 4. State coverage — [adequate]
Checked: IA surfaces (three role homes, lists, details, forms, analysis, map, notifications, profile menu) against State Patterns.

### Findings
- **[high]** State Patterns is a global table with no surface column, so per-surface walk is not possible. Several states are absent. Detail/Form: validation error, unsaved changes, save failure, save in progress (Form type: "save action reachable", nothing else). Accept/Reject: in-flight and failure. Notifications: unread vs read, empty list. Orders list: empty result for a filter, and no-match state. Charts: empty data. Map: loading and failure. *Fix:* convert to a surface-by-state table or add rows.
- **[medium]** Offline and server error are `[OPEN]`, with the reason "no backend yet". That is defensible now, but Suspense fallback is also open, so loading is committed only for sections, not routes.
- **[medium]** Permission and role guards are not covered (role mismatch on a URL, a Supplier opening an Admin route). Low impact with mock data, relevant once a backend exists.
- **[low]** Focus is covered globally ("native focus ring"). Pressed is covered. Disabled (for example Accept after acting) is not.

## 5. Visual reference coverage — [thin]
Checked: `.working/` files against inline links in the spines.

Files: `mobile-card-options.html` (four options A–D), `mobile-card-combo.html` (chosen direction: detail page and list page with empty state).

### Findings
- **[medium]** Both mocks are linked only in one trailing line of DESIGN.md Components, not at the relevant sections, and no link names what each file illustrates. EXPERIENCE.md links neither, though the combo mock shows list and empty states that EXPERIENCE specifies (Page types, State Patterns). *Fix:* link `mobile-card-combo.html` inline at DESIGN Elevation & Depth and Components, and at EXPERIENCE State Patterns and Page types.
- **[medium]** `mobile-card-options.html` is an exploration with four options, and the spines never say which was chosen or why. A consumer cannot tell whether it is current or superseded. *Fix:* note that it is superseded by the combo, or remove it from the reference line.
- **[medium]** The combo mock conflicts with the spine on points a consumer might copy: bottom bar label "Alerts" (rule: "Notifications"), a "Printing" pill in yellow and "Shipped" in blue (spine: Printing blue, Shipped blue; yellow is Accepted), a "Delivered" pill (label is "DONE"), and its own KPI hexes (`#3b82f6`, `#ef4444`, `#f97316`) rather than the status tokens. The line "illustrative colors; the spine wins on conflict" covers colors but not labels. *Fix:* correct the mock labels, or widen the disclaimer to labels and status mapping.
- **[low]** "Spine wins on conflict" is stated once, in DESIGN only. It is not stated in EXPERIENCE.
- **[low]** The mocks cover Admin only. Seller and Supplier home, and the bottom bar variants, have no visual reference.

## 6. Bloat & overspecification — [adequate]
Checked: pixel specs where tokens cover it, restated source content, prose where a table would work, decorative narrative.

### Findings
- **[medium]** Statements restating code behavior or rules rather than deciding anything. Examples: "Hex values above come from `tailwind.config.js`" and brand-green usage text (restates `styling.md`); EXPERIENCE Foundation restates the component kit and the roles; the Do's and Don'ts table repeats rules in CLAUDE.md (green-500, reuse components, tap size). *Fix:* reference the rules files once and keep only deltas.
- **[low]** Pixel values in prose duplicate tokens: "about 100px" (compact summary), "larger than 96px" (Best Seller image), "(16px)" next to `{rounded.card}`, "10px" for nav label, 44px/48px tap targets (also in EXPERIENCE). *Fix:* use tokens or leave the numbers to the component.
- **[low]** EXPERIENCE Decisions Log (5 bullets) duplicates `.memlog.md` and body text, and the Open Items list (9) largely duplicates inline `[OPEN]` tags. Both are useful but should be one place.
- **[low]** The bloat is small overall. The documents are concise and use tables well.

## 7. Inheritance discipline — [adequate]
Checked: `sources` resolution, name consistency across both files, EXPERIENCE token references, rule consistency with CLAUDE.md and `.claude/rules/*.md`.

### Findings
- **[medium]** Status model mismatch for notifications. The color table lists "New notification" under `status-action` (orange) and "Draft/Published" under other statuses. The real `NotificationStatus` values are `open` (red), `in_progress` (yellow) and `resolved` (green) in `src/data/mockNotifications.ts`. "New" is not a status there, and `open` is currently red, which the spine reads as a problem. *Fix:* map `open`, `in_progress` and `resolved` explicitly, and note the changes needed to the `NOTIFICATION_STATUS_*` maps. This extends the "differences from today" paragraph, which lists only order-status changes.
- **[medium]** The "Orders filtered by status" deep link (`/orders?status=<key>`) is claimed as existing for Seller. I found `useSearchParams` and a `status` param only in `seller/Orders.tsx`. `SupplierOrders.tsx` and the Admin `OrdersPage.jsx` have none. Seller's param values use `SELLER_STATUS`, not order keys. Supplier is not mentioned as needing it, though it is the Supplier's primary tile action. *Fix:* extend the requirement to Supplier and state which key set the param uses.
- **[medium]** The statement "Admin tiles are not tappable" is only partly accurate. `AdminDashboard.tsx` makes only the "Pending Match" tile clickable, and it navigates to `/admin/matching`. The tile set itself ("Pending Match") is not an order status, so the "needs attention" tile set for Admin is undefined. Open Item 9 flags only part of this.
- **[low]** Terminology drift against repo rules: the Admin bar says "Users" and Flow 3 says "suppliers waiting for approval", while the repo's open question is Store vs Users. The spine's "Partners" placeholder adds a fourth term. Sidebar labels were verified: Home, Users, Suppliers, Orders, Notifications, Payments, Settings for Admin; My Store, Orders, Notifications, Products, Integration, Billing, Settings for Seller; Home, Orders, Capabilities, Revenues, Notifications, Settings for Supplier. All spine bar items and profile entries exist, and the Admin bar order matches `MOBILE_NAV.admin`. `MOBILE_TOPBAR_H` 56 and `MOBILE_BOTTOM_NAV_H` 64 match the tokens.
- **[low]** Rule consistency is good overall: roles, "Notifications", "Sign out", title case, green-500, `orderStatusConfig.ts` as source of truth and "Supplier never sees the store name" all agree with CLAUDE.md and the rules. One new item: `dashboards.md` leaves "Payments for Seller/Supplier" open; the spine puts Billing and Integration in the Seller profile menu and omits Payments, which is consistent.
- **[low]** `sources` has no PRD. Acceptable here, but if the sprint planning expects traceability there is nothing to cite.
- **[low]** `description` is in the DESIGN frontmatter and not in EXPERIENCE. The Foundation prose fills that role.

## 8. Shape fit — [strong]
Checked: DESIGN section order, EXPERIENCE required sections, invented sections.

### Findings
- **[low]** DESIGN sections appear in canonical order (Brand & Style, Colors, Typography, Layout & Spacing, Elevation & Depth, Shapes, Components, Do's and Don'ts). "One color, one meaning" is a sub-heading under Colors, which fits.
- **[low]** EXPERIENCE has Foundation, Information Architecture, Voice and Tone, Component Patterns, State Patterns, Interaction Primitives, Accessibility Floor, Key Flows. Responsive & Platform is present, as it should be. Inspiration & Anti-patterns is omitted, which is defensible (no reference products). The memlog has no rejected references. Decisions Log and Open Items are invented sections; both earn their place but overlap (see 6). Page types lives inside IA and is a good fit.
- **[low]** `status: draft` in both files and no `[ASSUMPTION]` count is stated. Fine for now, but "draft" will need to change before story-dev consumes it.

## Mechanical notes
- Frontmatter: DESIGN has `name`, `description`, `status`, `updated` plus all token groups. EXPERIENCE has `name`, `status`, `sources`, `updated`. Both names are identical ("3D-Fly Dashboards"). `sources` paths (`CLAUDE.md`, `.claude/rules/dashboards.md`, `styling.md`, `data.md`) all exist; `naming-and-terminology.md`, `components.md`, `typescript.md` and `landing.md` are not listed although vocabulary rules come from the first.
- Token references: all `{...}` references resolve; none in EXPERIENCE use the brace syntax. EXPERIENCE refers to `ink-tertiary` in backticks without braces (State Patterns, Accessibility Floor), which is resolvable by name.
- Component names identical across files: no. See category 3 (Status tile / KPI tile; Order list / Tappable row).
- `.memlog.md` is consistent with both files (bar sizes, home order, one-glass-layer, color rule). It records no event for the mock or rule verification and no rejected options.
- Mock HTML: both parse as plain HTML with no scripts. Not checked in a browser (the mock itself says so).
- Not verified: contrast ratios (estimated by hand only), existence of Admin `/admin/matching` route, whether `Accept`/`Reject` on `SupplierHome.tsx` update status in place (handlers `handleAccept`/`handleReject` exist).
