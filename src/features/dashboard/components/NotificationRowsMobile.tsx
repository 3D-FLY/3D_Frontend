import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import {
  NOTIFICATION_STATUS_DOT,
  NOTIFICATION_STATUS_LABEL,
  type Notification,
} from "../../../data/mockNotifications.js";
import { roleInboxPath, type SidebarRole } from "./Sidebar.js";
import EmptyLine from "./EmptyLine.js";

interface NotificationRowsMobileProps {
  role: SidebarRole;
  notifications: Notification[];
}

/** Mobile home list: plain rows inside a card, separated by hairlines. */
export default function NotificationRowsMobile({ role, notifications }: NotificationRowsMobileProps) {
  if (notifications.length === 0) {
    return <EmptyLine>No open notifications.</EmptyLine>;
  }
  return (
    <ul className="-my-3 list-none divide-y divide-white/10 p-0">
      {notifications.map((n) => (
        <li key={n.id}>
          <Link to={roleInboxPath(role, n.id)} className="flex min-h-12 items-center gap-3 py-3">
            <span aria-hidden className={`w-1 shrink-0 self-stretch rounded-full ${NOTIFICATION_STATUS_DOT[n.status]}`} />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-[13px] font-semibold text-zinc-100">
                {n.orderId} · {n.title}
              </span>
              <span className="truncate text-[12px] text-zinc-400">{n.description}</span>
              <span className="sr-only">Status: {NOTIFICATION_STATUS_LABEL[n.status]}</span>
            </span>
            <ChevronRight size={16} aria-hidden className="shrink-0 text-zinc-400" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
