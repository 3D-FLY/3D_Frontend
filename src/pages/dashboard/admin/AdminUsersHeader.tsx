import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import ActionButton from "../../../features/dashboard/components/ActionButton.js";
import { DashboardPageTitle } from "../../../features/dashboard/components/DashboardPage.js";
import SlidingIndicator, { usePreviousIndex } from "../../../features/dashboard/components/SlidingIndicator.js";
import { SLIDE_TRANSITION } from "../../../features/dashboard/motion.js";
import { IN_PLACE_STATE } from "../../../features/dashboard/inPlaceNavigation.js";
import { getAdminStores } from "./adminStores.js";
import { getAdminSuppliers } from "./adminSuppliers.js";

const TABS = [
  { key: "stores",    label: "Stores",    to: "/dashboard/admin/users",     addLabel: "Add Store",    count: () => getAdminStores().length },
  { key: "suppliers", label: "Suppliers", to: "/dashboard/admin/suppliers", addLabel: "Add Supplier", count: () => getAdminSuppliers().length },
] as const;

/**
 * Header of the Stores and Suppliers lists.
 * Below md the two lists read as one "Users" page with a switch; on desktop each keeps its own title.
 */
export default function AdminUsersHeader({ active }: { active: (typeof TABS)[number]["key"] }) {
  const navigate = useNavigate();
  const current = TABS.find((t) => t.key === active) ?? TABS[0];
  const activeIndex = TABS.indexOf(current);
  const previousIndex = usePreviousIndex("admin-users-switch", activeIndex);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <DashboardPageTitle className="md:hidden">Users</DashboardPageTitle>
        <div className="hidden items-center gap-3 md:flex">
          <DashboardPageTitle>{current.label}</DashboardPageTitle>
          <span className="rounded-full border border-green-500/30 bg-green-500/15 px-2.5 py-0.5 text-[13px] font-bold text-green-500">
            {current.count()}
          </span>
        </div>
        <ActionButton variant="primary" onClick={() => navigate(`${current.to}/new`)}>
          {current.addLabel}
        </ActionButton>
      </div>

      <nav aria-label="Users" className="flex rounded-full border border-white/10 bg-white/5 p-1 md:hidden">
        <div className="relative flex flex-1">
          <SlidingIndicator index={activeIndex} previousIndex={previousIndex} count={TABS.length}>
            <span className="flex-1 rounded-full bg-green-500" />
          </SlidingIndicator>
          {TABS.map((tab, i) => {
            const isActive = i === activeIndex;
            return (
              <Link
                key={tab.key}
                to={tab.to}
                replace
                state={IN_PLACE_STATE}
                aria-current={isActive ? "page" : undefined}
                className="relative flex min-h-11 flex-1 rounded-full"
              >
                <motion.span
                  className="flex flex-1 items-center justify-center gap-1.5 text-[14px] font-semibold"
                  initial={{ color: i === previousIndex ? "#000000" : "#d4d4d8" }}
                  animate={{ color: isActive ? "#000000" : "#d4d4d8" }}
                  transition={SLIDE_TRANSITION}
                >
                  {tab.label}
                  <span>{tab.count()}</span>
                </motion.span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
