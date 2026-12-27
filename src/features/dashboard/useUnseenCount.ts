import { useEffect, useState } from "react";
import { getNewNotificationsCount, NOTIFICATIONS_UPDATED_EVENT } from "../../data/mockNotifications.js";
import type { SidebarRole } from "./components/Sidebar.js";

/** Unseen notifications of a role: the number, and the text of its badge ("99+" above 99). */
export function useUnseenCount(role: SidebarRole): { count: number; badge: string } {
  const [count, setCount] = useState(() => getNewNotificationsCount(role));

  useEffect(() => {
    const refresh = () => setCount(getNewNotificationsCount(role));
    refresh();
    window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, refresh);
    return () => window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, refresh);
  }, [role]);

  return { count, badge: count > 99 ? "99+" : String(count) };
}
