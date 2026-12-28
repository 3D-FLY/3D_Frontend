---
paths:
  - "src/pages/dashboard/**"
  - "src/features/dashboard/**"
  - "src/App.jsx"
---

# Role dashboards (Admin / Seller / Supplier)

## Roles and URLs
- `SidebarRole = "admin" | "seller" | "supplier"` in `src/features/dashboard/components/Sidebar.tsx`. This is the only role type. `NotificationRole` in `src/data/mockNotifications.ts` uses the same three values.
- URLs follow `/dashboard/<role>/<page>`, with detail pages at `/dashboard/<role>/<page>/:id`. Each role has a catch-all home route: `/dashboard/<role>/*` → `AdminDashboard` / `MyStore` / `SupplierHome`.
- Page files live in `src/pages/dashboard/<role>/`.
- Role banner labels come from `roleLabels` in `src/features/dashboard/DashboardLayout.tsx`: `ADMIN`, `MY STORE`, `SUPPLIER`.

## Routing (src/pages/dashboard/DashboardRoutes.tsx)
- `src/App.jsx` mounts this file at `/dashboard/*`, unless `VITE_HIDE_DASHBOARDS` is exactly `"true"` (`SHOW_DASHBOARDS` in `src/constants/showDashboards.ts`). Paths here start at the role: `path="supplier/orders"`, not `/dashboard/supplier/orders`. Links and `navigate()` keep the full URL.
- Routes are flat (no nested `<Outlet>` layout routes for dashboards). Declare **more specific paths before less specific ones** (`orders/:id` before `orders`, before `<role>/*`).
- Dashboard pages are lazy: `const SupplierOrdersPage = lazyPage(() => import("./supplier/SupplierOrders.js"));`, rendered inside `<Suspense fallback={<DashboardPageFallback />}>`.
- Dashboard routes sit **outside** `MainLayout`, so the landing Navbar/Footer don't render there.
- Renamed paths use `<Navigate replace>` (see `/dashboard/supplier/payments` → `/revenue`).

## Sidebar
- Nav items are static arrays `adminItems` / `sellerItems` / `supplierItems` of `{ label, to, icon }`, where `icon` is a lucide-react component. To add a page to the nav, append to the role's array. The order of the array is the display order.
- The role home item (`/dashboard/<role>`) needs `end` matching. That's already handled in the `end={…}` expression, so a new home-level path must be added there.
- Notifications links are built with `roleInboxPath(role, id?)`.
- `RoleSwitcher` (`src/components/ui/`, three quiet grey dots, one per role) sits at the very bottom of the sidebar (it moves up with `FooterSlim` at the end of the page) and, on phones, in `MobileTopBar` next to the avatar. No visible text: each dot has an `aria-label` and a `title`. The dots are close together, so the tap area is 44px high but only 18px wide (30px for the outer two), the one exception to the 44px rule.

## Page anatomy (reference: `src/pages/dashboard/admin/AdminDashboard.tsx`, `src/pages/dashboard/supplier/SupplierPayments.tsx`)
```tsx
export default function SupplierExample() {
  return (
    <DashboardLayout role="supplier">
      <DashboardPage title="Example">            {/* or header={<…custom row with <DashboardPageTitle>…>} */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">{/* StatusBadge KPIs */}</div>
        <DashboardCard index={0} title="Recent Orders" autoHeight viewAllTo="/dashboard/supplier/orders">
          <DashboardTable … />
        </DashboardCard>
      </DashboardPage>
    </DashboardLayout>
  );
}
```
- The page owns `<DashboardLayout role>`. The layout gives the fixed navbar (72px), sidebar (210px), green role banner, glow background, the `Turtle` watermark, page-enter motion, a max width of 1320px, and `FooterSlim`. **Never add top/left offsets, backgrounds, or a footer in a page.**
- `DashboardPage` provides `space-y-6`. Use `title` for a simple heading or `header` for a row with actions, back button, or badges.
- Grids are mobile-first: `grid-cols-1` then `sm:`/`lg:`/`xl:` columns, with `gap-6`.
- Derived data (filters, KPIs, table rows) is computed at **module level** from `src/data` when it doesn't depend on state (see `statusCards`, `recentOrders` in `AdminDashboard.tsx`). Inside the component it goes in `useMemo`.
- Table column definitions are a module-level `const …_COLUMNS = [{ key, header }]` plus `renderCell` with a `switch (key)`.
- Navigation uses `useNavigate()`. Order IDs drop the `#` in URLs (`o.id.replace("#", "")`).
- Role-agnostic features (Notifications, Global map) are shared components with `role`. The page file is a 5-line wrapper: see `src/pages/dashboard/supplier/SupplierNotifications.tsx` and `src/pages/dashboard/admin/MapPage.tsx`.
- Placeholder pages use the "Coming Soon" card from `src/pages/dashboard/admin/StoresPage.tsx`.

## Mobile shell (below `md`)
- `DashboardLayout` switches to the mobile shell **only for roles that have an entry in `MOBILE_NAV`** (`src/features/dashboard/mobileNav.ts`). All three roles have one. A `null` entry keeps the desktop layout at every width.
- Below `md`, the shell hides the desktop navbar, green banner, sidebar, and `FooterSlim`, and renders `MobileTopBar` (logo, role title from `roleLabels`, profile `UserMenu`) + `MobileBottomNav` (icon with the label under it, unread badge on Notifications). Both are in `src/features/dashboard/components/`.
- **Order and contents come only from `MOBILE_NAV[role]`.** `bottomBar` and `profileMenu` list route paths of existing sidebar items (label and icon come from `adminItems` / `sellerItems` / `supplierItems`). `profileMenu` also accepts `"profile"` (→ the role's Settings page) and `"signout"` (→ `/login`). To reorder or add items, edit that array and nothing else. `BOTTOM_BAR_ALSO_ACTIVE` keeps an item active on related pages: Admin's Users item covers Stores and Suppliers, which share `AdminUsersHeader` (a switch below `md`, separate titles on desktop).
- To give a role its mobile shell, replace its `null` with a config. If an item isn't a sidebar item yet, add it to the role's sidebar array first.
- Admin pages with no place on mobile: Supplier Map, Store(s). Detail pages are reached from the lists.
- Layout offsets: desktop values (`NAVBAR_H`, `SIDEBAR_W`, `BANNER_SLOT`, `MAIN_PL`) and mobile values (`MOBILE_TOPBAR_H`, `MOBILE_BOTTOM_NAV_H`) are passed as CSS variables and switched with `md:` classes (`MOBILE_SHELL_MAIN_CLASS`). Change the constants, not the classes.
- Account menu copy is "Sign out" (never "Log Out").
- KPI tiles on mobile: wrap `StatusBadge`s in `StatusBadgeGrid` (2 per row below `md`, fixed tile height). Number centered, label inside the tile; a tile with `onClick` also shows a small arrow. This look is mobile only: desktop keeps the number in a box with the label under it. Don't change the desktop tile.
- Mobile home skeleton (all roles): `SummaryCard`, then `StatusBadge`s in a `StatusBadgeGrid` (each opens Orders with `?status=`), then lists to act on (`NewOrdersMobile`, `NotificationRowsMobile`), then charts. Home lists every notification that is not `resolved`, seen or not.
- Tables on mobile: render cards instead (`hidden md:block` table + `md:hidden` list). Orders use the shared `OrderCardsMobile` (Admin through its `OrdersListMobile` wrapper). Short lists inside a card use `OrderRows` (`badge` replaces the order status, e.g. payment status in `FinancePage.tsx`). All Orders pages filter with `StatusFilterChips` and keep the filter in the URL (`?status=`). List filters are chips on desktop and a `FilterSelect` (field that opens a popup) below `md`, never a scrolling line of chips.
- Popups on mobile must render in `<body>` (`Modal` and `RejectModal` use a portal), otherwise the fixed bars cover them.
- Detail pages (order, notification, product, supplier, store) share one skeleton: `DetailHeader` (Back, title, status or badge, `action`), then the next action, then `DashboardCard`s made of `DetailRow`s. Orders also use `OrderProduct` and `OrderIssueBanner`. Below `lg` the two columns use `max-lg:contents` and cards are sorted with `max-lg:order-*`: action, product, money, shipping, the rest. No boxes inside cards. Order lists inside a detail page use `OrderRows`, not a table.
- Lists open their detail pages with `useOpenFromList()`, so the Back button of `DetailHeader` returns to the same filter and scroll position. An empty list shows `ListEmpty`.
- **Buttons:** always `ActionButton` (`actionButtonClass()` for links). One `primary` per screen, named after its result ("Mark as Ready"); the rest `secondary`; red actions `danger` (quiet text), `dangerFilled` only to confirm in a dialog. Never hand-write button classes. Choice chips and icon-only buttons are not `ActionButton`s.
- On detail pages below `md`, the primary action goes in `ActionBar` (fixed above the bottom nav, also shows the result message with Undo) and rare actions go in `ActionMenu` (the "⋯" sheet).
- Admin order details are a page (`/dashboard/admin/orders/:id`, `AdminOrderDetail.tsx`) with a Back button, not a popup. The order rows come from the `adminOrders.ts` adapter.

- Admin add/edit for suppliers and stores are pages, not popups: `/dashboard/admin/suppliers/new|:id/edit` and `/dashboard/admin/users/new|:id/edit` (`AdminSupplierForm.tsx`, `AdminStoreForm.tsx`, shared `EntityFormPage.tsx`). Their lists come from the in-memory adapters `adminSuppliers.ts` / `adminStores.ts`.

## Open questions
- Seller and supplier pages wrap `DashboardPage` in an extra page-enter `motion.div`, and admin pages don't (see styling.md).
- `AdminDashboardShell` (layout in the route, `/dashboard/admin/supplier-map`) vs layout inside the page (everything else). Use layout-inside-page for new pages.
- Admin has both `/supplier-map` and `/map`. The sidebar label "Store" points at `/stores`.

## Forms
- State: `useDashboardForm({ initial, validate, onSave })` (`src/features/dashboard/useDashboardForm.ts`). `validate` returns a message per field; use `checkRequired`, `checkEmail`, `checkPhone` from the same file.
- Fields: `FormField` with `error={form.errors.x}`. For another control, set `aria-invalid` (the first one gets focus on a failed save) and put `FieldError` under it.
- On the page, once, after `DashboardPage`: `<FormActions form={form} />`. It gives the phone Save (only after a change; `alwaysShowSave` for add / edit pages), the "Changes saved" message and the question before leaving. Put `<SaveButton form={form} />` in the page for desktop.
- A result message after leaving the page: `showNoticeOnNextPage(text)`. On the same page: `useNotice()` with `ActionBar` or the `notice` prop of `FormActions`.
- Demo values that a page saves live in `src/data/mockSettings.ts` (`createRecord`).
- The router in `src/App.jsx` is a data router, because the leaving question uses `useBlocker`. Only one blocker can be active, so only one `FormActions` per page.

## Focus, keyboard and spoken labels
- Dialogs: `Modal` with `label` (same as its title). It traps focus, closes on Escape and returns focus. A dialog with its own markup uses `useModalBehavior` with `initialDialogFocus`.
- Dropdowns: `useMenu({ open, onClose, triggerRef, menuRef })` (`src/features/dashboard/useMenu.ts`). The button has `aria-haspopup` and `aria-expanded`, the list `role="menu"` with a name, the items a `menuitem` or `menuitemradio` role, `tabIndex={-1}`, `MENU_ITEM_FOCUS` and a plain `onClick` (not `onMouseDown`, the keyboard never sends it).
- Page changes move focus to the page's `h1` (`usePageFocus`), so every page has one `h1`, also when it is not visible (`sr-only`).
- A button that is disabled while its action runs gets focus back through `useKeepFocus`; `ActionButton` already does this.
- Icon-only buttons have an `aria-label` that names the item ("View Order #0041"). `title` is not enough.
- On phones every control can be tapped in 44px. Keep a small look with `relative max-md:after:absolute max-md:after:-inset-*`, and check that the areas of neighbours don't overlap.

## Actions, empty and failed states
- An action that changes data: `const { run, isBusy, notice } = useDashboardAction()` (`src/features/dashboard/useDashboardAction.ts`), with `<ActionBar notice={notice} />`. `apply` changes the data and returns the undo; `failed` names what failed: "Couldn't accept #0041. Try again." Disable the buttons while `isBusy(key)`.
- `RejectModal` (`src/features/dashboard/components/`) asks for the reason wherever a supplier rejects an order: Home, the order page and the notification.
- A main button that disappears after its action: call `useTitleFocusWhenLost(status)` (`usePageFocus.ts`) in the page.
- From a dialog with text: `runFromDialog` in the page, `useDialogSubmit` and `FailedLine` in the dialog. The text stays after a failure.
- Nothing to show: `ListEmpty` in a list with a filter or search, `EmptyLine` in a card or instead of a chart, `emptyMessage` in `DashboardTable`.
- Wrong address: `<NotFound role item backTo backLabel />`.
- Routes: `lazyPage(() => import(...))` instead of `lazy`, with `fallback={<DashboardPageFallback />}`.
- See the states in development with `?demo=fail`, `?demo=empty` or `?demo=loading` (`src/data/demoMode.ts`).
