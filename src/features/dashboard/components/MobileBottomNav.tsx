import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { getNewNotificationsCount, NOTIFICATIONS_UPDATED_EVENT } from "../../../data/mockNotifications.js";
import SlidingIndicator, { usePreviousIndex } from "./SlidingIndicator.js";
import { SLIDE_TRANSITION } from "../motion.js";
import { BOTTOM_BAR_ALSO_ACTIVE } from "../mobileNav.js";
import { getNavItems, isRoleHome, roleInboxPath, type NavItem, type SidebarRole } from "./Sidebar.js";

export const MOBILE_BOTTOM_NAV_H = 64;

// green-500 and zinc-400 as values, because Framer animates between them
const ACTIVE_COLOR = "#5ac422";
const IDLE_COLOR = "#a1a1aa";

interface MobileBottomNavProps {
  role: SidebarRole;
  /** Route paths of sidebar items, in display order (from MOBILE_NAV). */
  items: string[];
  className?: string;
}

export default function MobileBottomNav({ role, items, className = "" }: MobileBottomNavProps) {
  const path = useLocation().pathname.replace(/\/+$/, "");
  const isItemActive = (to: string) =>
    [to, ...(BOTTOM_BAR_ALSO_ACTIVE[to] ?? [])].some(
      (p) => path === p || (!isRoleHome(p) && path.startsWith(`${p}/`)),
    );

  const navItems = getNavItems(role);
  const resolved = items
    .map((to) => navItems.find((i) => i.to === to))
    .filter((i): i is NavItem => i !== undefined);

  const activeIndex = resolved.findIndex((item) => isItemActive(item.to));
  const previousIndex = usePreviousIndex(`bottom-bar-${role}`, activeIndex);

  const [unreadCount, setUnreadCount] = useState(() => getNewNotificationsCount(role));

  useEffect(() => {
    const refresh = () => setUnreadCount(getNewNotificationsCount(role));
    refresh();
    window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, refresh);
    return () => window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, refresh);
  }, [role]);

  return (
    <nav
      className={`fixed right-0 bottom-0 left-0 z-50 border-t border-white/10 bg-dark ${className}`}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="relative m-0 flex list-none items-stretch justify-around p-0" style={{ height: MOBILE_BOTTOM_NAV_H }}>
        <li role="presentation" className="contents">
          <SlidingIndicator index={activeIndex} previousIndex={previousIndex} count={resolved.length}>
            <span className="mx-auto h-[3px] w-7 rounded-b bg-green-500" />
          </SlidingIndicator>
        </li>
        {resolved.map((item, i) => {
          const Icon = item.icon;
          const isActive = i === activeIndex;
          const showBadge = item.to === roleInboxPath(role) && unreadCount > 0;
          return (
            <li key={item.to} className="flex min-w-0 flex-1">
              <Link
                to={item.to}
                aria-current={isActive ? "page" : undefined}
                className="flex min-h-[44px] w-full"
              >
                <motion.span
                  className="flex w-full min-w-0 flex-col items-center justify-center gap-1 text-[11px] font-medium"
                  initial={{ color: i === previousIndex ? ACTIVE_COLOR : IDLE_COLOR }}
                  animate={{ color: isActive ? ACTIVE_COLOR : IDLE_COLOR }}
                  transition={SLIDE_TRANSITION}
                >
                  <span className="relative">
                    <Icon size={20} />
                    {showBadge && (
                      <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-green-500 px-1 text-[10px] font-bold text-black">
                        {unreadCount}
                      </span>
                    )}
                  </span>
                  <span className="max-w-full truncate">{item.label}</span>
                </motion.span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
