import type { OrderStatusKey } from "../constants/orderStatusConfig.js";
import { demoDate } from "./demoDates.js";
import { isDemoEmpty } from "./demoMode.js";

export type NotificationReason =
  | "supplier_rejected"
  | "no_supplier"
  | "production_delay"
  | "missing_data"
  | "shipping_issue"
  | "dispute_opened"
  | "order_delivered"
  | "new_order"
  | "deadline_soon"
  | "payment_received"
  | "order_cancelled";

/** Problems a seller can open a dispute about. */
export const DISPUTE_ELIGIBLE: NotificationReason[] = ["supplier_rejected", "shipping_issue"];

export type NotificationStatus = "open" | "in_progress" | "resolved";

export type NotificationRole = "admin" | "seller" | "supplier";

export interface Notification {
  id: string;
  orderId: string;
  reason: NotificationReason;
  title: string;
  description: string;
  date: string;
  status: NotificationStatus;
  isNew: boolean;
  role: NotificationRole;
}

// Dates are literals around DEMO_TODAY (demoDates.ts), moved to the present below.
const rawNotifications: Notification[] = [
  { id: "a1", orderId: "#0046", reason: "supplier_rejected", title: "Supplier Rejected",    description: "Rejected by: Supplier A — reason: capacity full",     date: "2025-05-14", status: "open",        isNew: true,  role: "admin"  },
  { id: "a2", orderId: "#0042", reason: "no_supplier",       title: "No Supplier Found",   description: "No match found in Tel Aviv area for FDM/PLA",          date: "2025-05-14", status: "open",        isNew: true,  role: "admin"  },
  { id: "a3", orderId: "#0032", reason: "missing_data",      title: "Missing Data",        description: "Missing: print file for product SoldierXPT",           date: "2025-05-11", status: "in_progress", isNew: false, role: "admin"  },
  { id: "a4", orderId: "#0040", reason: "shipping_issue",    title: "Shipping Delay",      description: "Package stuck at courier for 3 days",                  date: "2025-05-14", status: "open",        isNew: true,  role: "admin"  },
  { id: "a5", orderId: "#0034", reason: "production_delay",  title: "Production Delay",    description: "Supplier reported 2-day delay on order #0034",         date: "2025-05-09", status: "resolved",    isNew: false, role: "admin"  },
  { id: "a6", orderId: "#0041", reason: "supplier_rejected", title: "Supplier Rejected",   description: "Your order was rejected by PrintLab Berlin",           date: "2025-05-13", status: "open",        isNew: true,  role: "seller" },
  { id: "a7", orderId: "#0038", reason: "shipping_issue",    title: "Shipping Delay",      description: "Your package has been delayed at the courier",         date: "2025-05-10", status: "open",        isNew: true,  role: "seller" },
  { id: "a8", orderId: "#0036", reason: "dispute_opened",    title: "Dispute Opened",      description: "A dispute has been opened on order #0036",             date: "2025-05-08", status: "in_progress", isNew: false, role: "seller" },
  { id: "a9", orderId: "#0035", reason: "order_delivered",   title: "Order Delivered",     description: "Order #0035 has been delivered successfully",          date: "2025-05-07", status: "resolved",    isNew: false, role: "seller" },
  { id: "s1", orderId: "#0042", reason: "new_order",         title: "New Order Proposed",  description: "A new print order has been assigned to you",           date: "2025-05-14", status: "open",        isNew: true,  role: "supplier" },
  { id: "s2", orderId: "#0043", reason: "deadline_soon",     title: "Deadline Approaching", description: "Order #0043 must be shipped by tomorrow",             date: "2025-05-14", status: "open",        isNew: true,  role: "supplier" },
  { id: "s3", orderId: "#0038", reason: "dispute_opened",    title: "Dispute Opened",      description: "A dispute has been opened on order #0038",             date: "2025-05-10", status: "in_progress", isNew: false, role: "supplier" },
  { id: "s4", orderId: "#0033", reason: "payment_received",  title: "Payment Received",    description: "Payment of $14.00 received for order #0033",           date: "2025-05-08", status: "resolved",    isNew: false, role: "supplier" },
  { id: "s5", orderId: "#0046", reason: "order_cancelled",   title: "Order Cancelled",     description: "Order #0046 has been cancelled by the platform",       date: "2025-05-14", status: "resolved",    isNew: false, role: "supplier" },
];

export const mockNotifications: Notification[] = (isDemoEmpty ? [] : rawNotifications).map((n) => ({ ...n, date: demoDate(n.date) }));

export function getNotificationsByRole(role: NotificationRole): Notification[] {
  return mockNotifications.filter((a) => a.role === role);
}

export function getNewNotificationsCount(role: NotificationRole): number {
  return mockNotifications.filter((a) => a.role === role && a.isNew).length;
}

export const NOTIFICATIONS_UPDATED_EVENT = "notifications:updated";

/** Marks all notifications for a role as seen — mutates the shared mock array in place. */
export function markNotificationsSeen(role: NotificationRole): void {
  mockNotifications.forEach((a) => {
    if (a.role === role) a.isNew = false;
  });
  window.dispatchEvent(new Event(NOTIFICATIONS_UPDATED_EVENT));
}

export function setNotificationStatus(id: string, status: NotificationStatus): void {
  const notification = mockNotifications.find((n) => n.id === id);
  if (!notification || notification.status === status) return;
  notification.status = status;
  window.dispatchEvent(new Event(NOTIFICATIONS_UPDATED_EVENT));
}

/** Admin marks a notification as handled. The order stays as it is. Returns the undo. */
export function resolveNotification(id: string): () => void {
  const before = mockNotifications.find((n) => n.id === id)?.status;
  setNotificationStatus(id, "resolved");
  return () => {
    if (before) setNotificationStatus(id, before);
  };
}

/** Supplier notifications that ask for a step on the order: their status follows the order, wherever it was changed. */
export function syncNotificationsWithOrder(orderId: string, orderStatus: OrderStatusKey): void {
  for (const n of mockNotifications) {
    if (n.orderId !== orderId) continue;
    if (n.reason === "new_order") {
      setNotificationStatus(n.id, orderStatus === "pending" ? "open" : "resolved");
    } else if (n.reason === "deadline_soon") {
      const waiting = orderStatus === "pending" || orderStatus === "accepted";
      const sent = orderStatus === "shipped" || orderStatus === "delivered" || orderStatus === "cancelled";
      setNotificationStatus(n.id, sent ? "resolved" : waiting ? "open" : "in_progress");
    }
  }
}

// ─── Display config ───────────────────────────────────────────────────────────

export const NOTIFICATION_STATUS_LABEL: Record<NotificationStatus, string> = {
  open: "Open",
  in_progress: "In Progress",
  resolved: "Resolved",
};

export const NOTIFICATION_STATUS_DOT: Record<NotificationStatus, string> = {
  open: "bg-orange-400",
  in_progress: "bg-sky-400",
  resolved: "bg-green-400",
};

export const NOTIFICATION_STATUS_TEXT: Record<NotificationStatus, string> = {
  open: "text-orange-400",
  in_progress: "text-sky-400",
  resolved: "text-green-500",
};

export const NOTIFICATION_STATUS_BORDER: Record<NotificationStatus, string> = {
  open: "border-orange-400/30",
  in_progress: "border-sky-400/30",
  resolved: "border-green-400/30",
};

export const NOTIFICATION_STATUS_BG: Record<NotificationStatus, string> = {
  open: "bg-orange-400/10",
  in_progress: "bg-sky-400/10",
  resolved: "bg-green-400/10",
};

export const NOTIFICATION_REASON_LABEL: Record<NotificationReason, string> = {
  supplier_rejected: "Supplier Rejected",
  no_supplier:       "No Supplier Found",
  production_delay:  "Production Delay",
  missing_data:      "Missing Data",
  shipping_issue:    "Shipping Issue",
  dispute_opened:    "Dispute Opened",
  order_delivered:   "Order Delivered",
  new_order:         "New Order",
  deadline_soon:     "Deadline Approaching",
  payment_received:  "Payment Received",
  order_cancelled:   "Order Cancelled",
};

/** Left strip color. It shows how far the notification was handled, never its type (the title names the type). */
export const NOTIFICATION_STATUS_ACCENT: Record<NotificationStatus, string> = {
  open: "border-l-orange-400",
  in_progress: "border-l-sky-400",
  resolved: "border-l-green-400",
};

/** Returns card classes — left border = notification status. */
export function getNotificationCardClasses(status: NotificationStatus): string {
  return [
    "mb-3 flex min-h-[60px] cursor-pointer items-center gap-3 rounded-2xl",
    "border border-white/10 border-l-4 bg-[rgba(149,149,149,0.05)] px-5 py-2",
    "transition-colors hover:bg-[rgba(149,149,149,0.1)]",
    NOTIFICATION_STATUS_ACCENT[status],
  ].join(" ");
}
