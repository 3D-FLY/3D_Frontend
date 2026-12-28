import { Link } from "react-router-dom";
import type { SidebarRole } from "../../features/dashboard/components/Sidebar.js";

const ROLES: { role: SidebarRole; label: string }[] = [
  { role: "admin",    label: "Admin dashboard"    },
  { role: "seller",   label: "Seller dashboard"   },
  { role: "supplier", label: "Supplier dashboard" },
];

interface RoleSwitcherProps {
  /** The open dashboard. Its dot is slightly stronger. Leave out on the public site. */
  role?: SidebarRole;
  className?: string;
}

/**
 * Three quiet grey dots, one per role, each opening that role's home. Used in the dashboards and the landing footer.
 * The dots sit close together, so a tap area is 18px wide and 44px high; the outer two reach further out.
 */
export default function RoleSwitcher({ role, className = "" }: RoleSwitcherProps) {
  return (
    <nav aria-label="Dashboards" className={`flex shrink-0 justify-center ${className}`}>
      {ROLES.map((item) => {
        const current = item.role === role;
        return (
          <Link
            key={item.role}
            to={`/dashboard/${item.role}`}
            aria-label={item.label}
            title={item.label}
            aria-current={current ? "true" : undefined}
            className="group relative flex h-11 w-[18px] shrink-0 items-center justify-center rounded-md after:absolute after:inset-y-0 first:after:-left-3 first:after:right-0 last:after:left-0 last:after:-right-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
          >
            <span
              aria-hidden
              className={`rounded-full transition-colors ${
                current ? "h-2.5 w-2.5 bg-zinc-400" : "h-2 w-2 bg-zinc-500 group-hover:bg-zinc-400"
              }`}
            />
          </Link>
        );
      })}
    </nav>
  );
}
