import type { SidebarRole } from "./components/Sidebar.js";

/**
 * Mobile shell config (below `md`), one entry per role.
 * - `bottomBar`: route paths of existing sidebar items, in display order. Label and icon
 *   come from the sidebar item, so reordering this array is the only change needed.
 * - `profileMenu`: same, plus the special keys "profile" and "signout".
 * - `null`: the role's mobile design isn't ready yet, so it keeps the desktop layout at every width.
 */
export type ProfileMenuKey = "profile" | "signout" | (string & {});

export interface MobileNavConfig {
  bottomBar: string[];
  profileMenu: ProfileMenuKey[];
}

/** Bottom bar items that stay active on other pages too: the phone's Users page holds Stores and Suppliers. */
export const BOTTOM_BAR_ALSO_ACTIVE: Record<string, string[]> = {
  "/dashboard/admin/users": ["/dashboard/admin/suppliers"],
};

export const MOBILE_NAV: Record<SidebarRole, MobileNavConfig | null> = {
  admin: {
    bottomBar: [
      "/dashboard/admin/notifications",
      "/dashboard/admin/orders",
      "/dashboard/admin/users",
      "/dashboard/admin",
    ],
    profileMenu: ["/dashboard/admin/payments", "/dashboard/admin/settings", "signout"],
  },
  seller: {
    bottomBar: [
      "/dashboard/seller/notifications",
      "/dashboard/seller/orders",
      "/dashboard/seller/products",
      "/dashboard/seller",
    ],
    profileMenu: [
      "/dashboard/seller/integration",
      "/dashboard/seller/billing",
      "/dashboard/seller/settings",
      "signout",
    ],
  },
  supplier: {
    bottomBar: [
      "/dashboard/supplier/notifications",
      "/dashboard/supplier/orders",
      "/dashboard/supplier/revenue",
      "/dashboard/supplier",
    ],
    profileMenu: ["/dashboard/supplier/capabilities", "/dashboard/supplier/settings", "signout"],
  },
};
