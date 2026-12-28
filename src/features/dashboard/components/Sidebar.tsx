import { NavLink } from "react-router-dom";
import { type LucideIcon, LayoutDashboard, Users, Truck, MapPin, ShoppingCart, Store, Settings, Settings2, Package, Plug, CreditCard, DollarSign, Bell, Home } from "lucide-react";

export type SidebarRole = "admin" | "seller" | "supplier";

/** Role title shown in the desktop banner and the mobile top bar. */
export const roleLabels: Record<SidebarRole, string> = {
  admin: "ADMIN",
  seller: "MY STORE",
  supplier: "SUPPLIER",
};

export function roleInboxPath(role: SidebarRole, id?: string) {
  const page = "notifications";
  return id ? `/dashboard/${role}/${page}/${id}` : `/dashboard/${role}/${page}`;
}

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
}

interface SidebarProps {
  role: SidebarRole;
}

export const adminItems: NavItem[] = [
  { label: "Home",         to: "/dashboard/admin",              icon: LayoutDashboard },
  { label: "Users",        to: "/dashboard/admin/users",        icon: Users           },
  { label: "Suppliers",    to: "/dashboard/admin/suppliers",    icon: Truck           },
  { label: "Supplier Map", to: "/dashboard/admin/supplier-map", icon: MapPin          },
  { label: "Orders",       to: "/dashboard/admin/orders",       icon: ShoppingCart    },
  { label: "Notifications", to: "/dashboard/admin/notifications", icon: Bell           },
  { label: "Payments",     to: "/dashboard/admin/payments",     icon: DollarSign      },
  { label: "Store",        to: "/dashboard/admin/stores",        icon: Store           },
  { label: "Settings",     to: "/dashboard/admin/settings",     icon: Settings        },
];

export const sellerItems: NavItem[] = [
  { label: "My Store",    to: "/dashboard/seller",             icon: Store           },
  { label: "Orders",      to: "/dashboard/seller/orders",      icon: ShoppingCart    },
  { label: "Notifications", to: "/dashboard/seller/notifications", icon: Bell          },
  { label: "Products",    to: "/dashboard/seller/products",    icon: Package         },
  { label: "Integration", to: "/dashboard/seller/integration", icon: Plug            },
  { label: "Billing",     to: "/dashboard/seller/billing",     icon: CreditCard      },
  { label: "Settings",    to: "/dashboard/seller/settings",    icon: Settings        },
];

export const supplierItems: NavItem[] = [
  { label: "Home",         to: "/dashboard/supplier",              icon: Home       },
  { label: "Orders",       to: "/dashboard/supplier/orders",        icon: ShoppingCart },
  { label: "Capabilities", to: "/dashboard/supplier/capabilities",  icon: Settings2  },
  { label: "Revenues",     to: "/dashboard/supplier/revenue",       icon: DollarSign },
  { label: "Notifications", to: "/dashboard/supplier/notifications", icon: Bell      },
  { label: "Settings",     to: "/dashboard/supplier/settings",      icon: Settings   },
];

export function getNavItems(role: SidebarRole): NavItem[] {
  return role === "admin" ? adminItems : role === "seller" ? sellerItems : supplierItems;
}

/** Role home links need exact (`end`) matching so they aren't active on every sub-page. */
export function isRoleHome(to: string) {
  return to === "/dashboard/admin" || to === "/dashboard/seller" || to === "/dashboard/supplier";
}

export default function Sidebar({ role }: SidebarProps) {
  const items = getNavItems(role);

  return (
    <nav aria-label="Main" className="flex flex-col gap-1 w-full">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={isRoleHome(item.to)}
            className={({ isActive }) =>
              [
                "group relative flex items-center gap-2.5 w-full px-4 py-2",
                "text-[14px] leading-5 font-medium uppercase tracking-wide",
                "transition-all duration-200 rounded-md",

                isActive
                  ? "bg-gray-100 text-black"
                  : "text-gray-500 hover:text-black hover:bg-gray-50",
              ].join(" ")
            }
          >
            {/* Active indicator (פס בצד) */}
            <span
              className={`absolute left-0 top-0 h-full w-[3px] rounded-r-md transition-all ${
                location.pathname === item.to
                  ? "bg-black opacity-100"
                  : "opacity-0 group-hover:opacity-50"
              }`}
            />

            <Icon size={16} aria-hidden className="shrink-0" />
            {item.label}
          </NavLink>
        );
      })}
    </nav>
  );
}