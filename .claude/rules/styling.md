---
paths:
  - "src/**/*.{tsx,jsx,css}"
  - "tailwind.config.js"
---

# Styling

## Where tokens are defined
- `tailwind.config.js`: `dark` (DEFAULT `#222222`), `green` (DEFAULT and **500 = `#5ac422`**), `gray` (DEFAULT and 500 = `#959595`, plus `1000 = #D9D9D9`), and the font families `sans` (Montserrat), `staatliches`, `inter`.
- `src/index.css`: loads Tailwind v4 with `@import "tailwindcss"` + `@config "../tailwind.config.js"`, re-declares `--color-dark/green/gray` and fonts in `@theme`, sets `--nav-h: 72px`, gives `h1–h6` Montserrat 900 italic by default, and defines the `.scrollbar-native-hidden` utility.
- Don't add new global CSS files. The existing per-feature CSS files (`navbar.css`, `MainSection.css`, `whatCanYouSell.css`, `registration-form.css`) are legacy.

## Colors
- **Brand green: use `bg-green-500` / `text-green-500` / `border-green-500`** (and opacity variants like `bg-green-500/10`). Don't write `bg-[#5ac422]` or bare `bg-green` in new code (both exist and are legacy).
- Raw `#5ac422` is allowed only where classes can't be used: inline `style`, Recharts props (`stroke="#5ac422"` in `src/pages/dashboard/supplier/SupplierPayments.tsx`), and Framer `animate` color values (`src/pages/Explore.jsx`).
- Dashboard surfaces are dark: page `bg-dark`, text `text-white` / `text-zinc-100…400`, dividers `bg-white/10`, borders `border-white/10`. Use `zinc-*` for neutrals in dashboard code (341 uses). `slate-*` appears in a few landing files only.
- Quiet text, placeholders and chart axis labels are `zinc-400` (`#a1a1aa` in Recharts props), or `zinc-300` on a lighter box inside a card. Never use `zinc-500`, `zinc-600` or faded white (`text-white/40` and below) for text; `zinc-500` and `zinc-600` are for decorative icons only. No text under 11px. Red text on a red tint or a lighter box is `red-300`.
- Glass card surface: `border border-white/10 bg-[rgba(149,149,149,0.1)] backdrop-blur-[12px] rounded-2xl`. Don't recreate it; use `DashboardCard` (see `src/features/dashboard/components/DashboardCard.tsx`) or `EntityCard`.
- Text inputs on dark: `rounded-md border border-white/10 bg-[rgba(5,10,7,0.7)] … focus:border-green-500`. See `searchInputClass` in `src/pages/dashboard/admin/AdminDashboard.tsx`.
- Status colors come from `ORDER_STATUS_CONFIG` (`dot`, `text`, `border`, `bg` classes) in `src/constants/orderStatusConfig.ts`. The KPI accent palette is `"green" | "yellow" | "orange" | "blue" | "red"` (`StatusBadge.tsx`). Never invent a status color. Notification colors follow handling status (`NOTIFICATION_STATUS_*` in `src/data/mockNotifications.ts`), never the notification type.

## Tailwind vs inline style
- Tailwind classes by default.
- Inline `style={{}}` is used for (a) layout math from JS constants (`NAVBAR_H`, `SIDEBAR_W` in `src/features/dashboard/DashboardLayout.tsx`), and (b) runtime colors such as an entity's `accentColor` (`EntityCard.tsx`). Keep inline style to those two cases.
- Fluid type uses `clamp()` in arbitrary values: `text-[clamp(16px,1.6vw,24px)]` (card title) and `text-[clamp(22px,2.5vw,32px)]` (page title, `DASHBOARD_PAGE_TITLE_CLASS`).
- Uppercase labels are done with CSS (`uppercase tracking-wide` / `tracking-[0.1em]`), not by uppercasing the source string. See `Sidebar.tsx` and `DashboardCard.tsx`.
- Join conditional classes with template literals or an array `.join(" ")` (`Sidebar.tsx`). There's no `clsx`/`cn` helper in the repo, so don't add one.

## Animation
Dashboards use one style ("soft"). All values live in `src/features/dashboard/motion.ts`; never write a duration, easing or distance in a page.
- **Page entrance:** `usePageEntrance` (in `DashboardLayout`) slides the blocks of a page in, one after the other: from the right on a new page, from the left on Back. There is no exit. Don't add an entrance to a page, card, tile or row. A block is found by itself; mark an item with `data-enter` when each item of a group (tiles, cards on the page background) should enter separately. Anything inside a block moves with it, so nothing enters twice.
- **Popups, menus, messages, rows that open or leave:** `const presets = useMotionPresets()`, then `<motion.div {...presets.menu}>` (`backdrop`, `sheet`, `dialog`, `menu`, `notice`, `row`, `fade`) inside `<AnimatePresence>`. Render `Modal` and `RejectModal` conditionally inside `<AnimatePresence>` too, so they can fade out.
- **Filtered lists:** wrap the list in `<ListFade id={filter}>`.
- **Charts:** spread `useChartDraw()` on every Recharts `<Line>` and `<Bar>`.
- **Numbers** show their real value at once. Never count up.
- **Reduced motion:** the hooks above already turn everything into a short fade. `MotionConfig reducedMotion="user"` in `main.jsx` does not stop `height` or `width`, so use the presets for those.
- Layout chrome uses `duration 0.55, ease [0.4, 0, 0.2, 1]` (DashboardLayout banner). Keep that only for chrome.
- `SlidingIndicator` + `usePreviousIndex(id, index)` (`src/features/dashboard/components/SlidingIndicator.tsx`): the active mark that slides between equal-width items (mobile bottom bar, Stores / Suppliers switch). It remembers its last position, because every page rebuilds its own layout. Use `SLIDE_TRANSITION`.
- Two routes that read as one page (Stores / Suppliers on mobile): link with `replace` and `state={IN_PLACE_STATE}` (`src/features/dashboard/inPlaceNavigation.ts`). The page then stays still and only its `data-enter` items fade in.
- The Add Product form still has its own step animations.

- Form fields in the dashboard use `FormField` (`src/features/dashboard/components/FormField.tsx`), the Settings-page look. Do not use the landing `src/components/ui/Input.tsx` inside the dashboard.
- `DashboardCard bareOnMobile`: below `md` the card loses its glass surface and divider so its children (glass cards) sit directly on the page background. Desktop is unchanged.

## Charts (Recharts)
Follow `src/pages/dashboard/supplier/SupplierPayments.tsx`: wrap in `ResponsiveContainer width="100%"` inside a `DashboardCard autoHeight`; grid `stroke="rgba(255,255,255,0.06)"`; axis ticks `{ fill: "#a1a1aa", fontSize: 12 }`, `axisLine={false} tickLine={false}`; tooltip `contentStyle={{ background: "#0d1a10", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px" }}`; series stroke `#5ac422`, `strokeWidth={2}`, `dot={false}`. Wrap the `ResponsiveContainer` in `<ChartText text="…">` with the numbers as one sentence, and set `accessibilityLayer={false}` on the chart.

## Fonts
Montserrat (`font-sans`) everywhere. `font-staatliches` and `font-inter` are for specific landing elements only.
