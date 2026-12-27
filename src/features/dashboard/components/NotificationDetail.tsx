import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import DashboardLayout from "../DashboardLayout.js";
import DashboardCard from "./DashboardCard.js";
import DashboardPage from "./DashboardPage.js";
import ActionBar from "./ActionBar.js";
import ActionButton from "./ActionButton.js";
import DetailHeader from "./DetailHeader.js";
import DetailRow from "./DetailRow.js";
import ActionSheet, { type ActionSheetGroup } from "./ActionSheet.js";
import OrderStatusPill from "./OrderStatusPill.js";
import {
  mockNotifications,
  NOTIFICATION_STATUS_DOT,
  NOTIFICATION_STATUS_LABEL,
  setNotificationStatus,
  type Notification,
  type NotificationReason,
} from "../../../data/mockNotifications.js";
import { assignOrderSupplier, mockOrders, updateOrderStatus, type Order } from "../../../data/mockOrders.js";
import { getProductById } from "../../../data/mockProducts.js";
import { getSupplierById, mockSuppliers } from "../../../data/mockSuppliers.js";
import { SUPPLIER_NEXT_ACTION, getStatusConfig } from "../../../constants/orderStatusConfig.js";
import type { SidebarRole } from "./Sidebar.js";
import { roleInboxPath } from "./Sidebar.js";
import { money } from "../money.js";

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

const DISPUTE_ELIGIBLE: NotificationReason[] = ["supplier_rejected", "shipping_issue"];
const SUPPLIER_ASSIGNABLE: NotificationReason[] = ["supplier_rejected", "no_supplier"];

/** The one main action, if there is still something to do. A supplier's action is the next step of the order itself. */
function getPrimaryAction({ role, reason, status }: Notification, order: Order | undefined): string | undefined {
  if (!order || status === "resolved") return undefined;
  if (role === "admin") return SUPPLIER_ASSIGNABLE.includes(reason) ? "Assign to New Supplier" : undefined;
  if (role === "seller") return status === "open" && DISPUTE_ELIGIBLE.includes(reason) ? "Open Dispute" : undefined;
  return reason === "new_order" || reason === "deadline_soon" ? SUPPLIER_NEXT_ACTION[order.status]?.label : undefined;
}

/** Other active suppliers, those that can print this order first. */
function getSupplierGroups(order: Order, onSelect: (supplierId: string, name: string) => void): ActionSheetGroup[] {
  const tech = getProductById(order.productId)?.printSettings.tech;
  const others = mockSuppliers.filter((s) => s.isActive && s.id !== order.supplierId);
  const fits = (s: (typeof others)[number]) => s.technologies.some((x) => x === tech) && s.materials.includes(order.material);
  const items = (list: typeof others) =>
    list.map((s) => ({
      label: s.name,
      detail: `${s.city} · ${s.technologies.join(", ")} · ${s.materials.join(", ")}`,
      onSelect: () => onSelect(s.id, s.name),
    }));
  return [
    { title: `Can Print ${tech ?? ""} ${order.material}`, items: items(others.filter(fits)) },
    { title: "Other Suppliers", items: items(others.filter((s) => !fits(s))) },
  ];
}

interface NotificationDetailProps {
  role: SidebarRole;
}

function NotFound({ role }: { role: SidebarRole }) {
  const navigate = useNavigate();
  return (
    <DashboardLayout role={role}>
      <div className="flex flex-col items-center justify-center gap-4 py-24">
        <p className="text-sm text-zinc-400">Notification not found.</p>
        <button
          type="button"
          onClick={() => navigate(roleInboxPath(role))}
          className="flex items-center gap-2 text-sm text-green-500 hover:underline"
        >
          <ArrowLeft size={15} /> Back to Notifications
        </button>
      </div>
    </DashboardLayout>
  );
}

export default function NotificationDetail({ role }: NotificationDetailProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [notice, setNotice] = useState<{ text: string; onUndo?: () => void } | null>(null);
  const [assignOpen, setAssignOpen] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), notice.onUndo ? 8000 : 2000);
    return () => clearTimeout(timer);
  }, [notice]);

  const notification = mockNotifications.find((a) => a.id === id && a.role === role);

  if (!notification) {
    return <NotFound role={role} />;
  }

  const order = mockOrders.find((o) => o.id === notification.orderId);

  // The data changes in place; showing or closing the notice is what re-renders the page.
  const fireMockAction = () => setNotice({ text: "Action sent successfully." });

  /** Undo puts back the order and the notification as they were before the action. */
  const showUndo = (text: string, undoOrder?: () => void) => {
    const before = notification.status;
    return () =>
      setNotice({
        text,
        onUndo: () => {
          undoOrder?.();
          setNotificationStatus(notification.id, before);
          setNotice(null);
        },
      });
  };

  const assignTo = (supplierId: string, name: string) => {
    if (!order) return;
    const { supplierId: oldSupplier, status: oldStatus } = order;
    const notify = showUndo(`Sent to ${name}`, () => assignOrderSupplier(order.id, oldSupplier, oldStatus));
    assignOrderSupplier(order.id, supplierId);
    setNotificationStatus(notification.id, "resolved");
    notify();
  };

  const runPrimaryAction = () => {
    if (!order) return;
    if (role === "admin") {
      setAssignOpen(true);
    } else if (role === "seller") {
      const notify = showUndo("Dispute opened");
      setNotificationStatus(notification.id, "in_progress");
      notify();
    } else {
      const next = SUPPLIER_NEXT_ACTION[order.status];
      if (!next) return;
      const oldStatus = order.status;
      const notify = showUndo(`Order is now ${getStatusConfig(next.status).label}`, () => updateOrderStatus(order.id, oldStatus));
      updateOrderStatus(order.id, next.status);
      notify();
    }
  };

  const goToOrder = () => {
    const rawId = notification.orderId.replace("#", "");
    if (role === "admin") {
      navigate(`/dashboard/admin/orders/${rawId}`);
    } else {
      navigate(`/dashboard/${role}/orders/${rawId}`);
    }
  };

  const primaryAction = getPrimaryAction(notification, order);

  const timelineSteps = [
    { label: "Notification Created", done: true, date: `${formatDate(notification.date)} 09:14` },
    { label: "Assigned to Team", done: true, date: `${formatDate(notification.date)} 09:20` },
  ];

  return (
    <DashboardLayout role={role}>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full"
      >
        <DashboardPage
          header={<DetailHeader title={notification.title} backTo={roleInboxPath(role)} backLabel="Back to Notifications" />}
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* ─── LEFT COLUMN ─────────────────────────────────────────── */}
            <div className="flex flex-col gap-6 max-lg:contents">
              <DashboardCard index={0} title="Notification Details" autoHeight withBackground={false} className="max-lg:order-1">
                <div className="flex flex-col">
                  <DetailRow label="Order #">
                    <span className="font-mono text-[13px] text-zinc-200">{notification.orderId}</span>
                  </DetailRow>
                  <DetailRow label="Status">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${NOTIFICATION_STATUS_DOT[notification.status]}`} />
                    {NOTIFICATION_STATUS_LABEL[notification.status]}
                  </DetailRow>
                  <DetailRow label="Type">
                    <span className="text-[13px] text-zinc-200">{notification.title}</span>
                  </DetailRow>
                  <DetailRow label="Date">
                    <span className="text-[13px] text-zinc-200">{formatDate(notification.date)}</span>
                  </DetailRow>
                  <DetailRow label="Description">
                    <span className="max-w-[280px] text-[13px] leading-relaxed text-zinc-200">
                      {notification.description}
                    </span>
                  </DetailRow>
                </div>
              </DashboardCard>

              <DashboardCard index={1} title="Linked Order" autoHeight withBackground={false} className="max-lg:order-3">
                {order ? (
                  <div className="flex flex-col">
                    <DetailRow label="Product">
                      <span className="text-[13px] text-zinc-200">{getProductById(order.productId)?.name ?? "Unknown"}</span>
                    </DetailRow>
                    <DetailRow label="Supplier">
                      <span className="text-[13px] text-zinc-200">{getSupplierById(order.supplierId)?.name ?? "Unknown"}</span>
                    </DetailRow>
                    <DetailRow label="Status">
                      <OrderStatusPill status={order.status} />
                    </DetailRow>
                    {/* Suppliers see what they earn, never the store's price */}
                    <DetailRow label={role === "supplier" ? "Revenue" : "Total"}>
                      <span className="text-[13px] font-semibold text-green-500">
                        {money((role === "supplier" ? order.supplierCost : order.sellerPrice) * order.quantity)}
                      </span>
                    </DetailRow>
                    <ActionButton
                      onClick={goToOrder} size="sm" className="mt-4 self-end"
                    >
                      View Order <span>→</span>
                    </ActionButton>
                  </div>
                ) : (
                  <p className="text-sm text-zinc-500">No linked order data available.</p>
                )}
              </DashboardCard>
            </div>

            {/* ─── RIGHT COLUMN ────────────────────────────────────────── */}
            <div className="flex flex-col gap-6 max-lg:contents">
              <DashboardCard index={2} title="Actions" autoHeight withBackground={false} className="max-lg:order-2">
                <div className="flex flex-col gap-3">
                  {/* Below md the primary action is the fixed button of ActionBar */}
                  {primaryAction && (
                    <ActionButton variant="primary" className="max-md:hidden" onClick={runPrimaryAction}>
                      {primaryAction}
                    </ActionButton>
                  )}
                  {role === "admin" ? (
                    <>
                      <ActionButton onClick={fireMockAction}>Contact Seller</ActionButton>
                      <ActionButton onClick={fireMockAction}>Contact Supplier</ActionButton>
                      <div className="mt-2 flex flex-col gap-2 border-t border-white/10 pt-4">
                        <label htmlFor="internal-note" className="text-[12px] font-semibold text-zinc-400">
                          Add Internal Note
                        </label>
                        <textarea
                          id="internal-note"
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          placeholder="Write a note visible to admins only..."
                          rows={3}
                          className="w-full resize-none rounded-xl border border-white/10 bg-dark px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-zinc-500 focus:border-green-500/40"
                        />
                        <ActionButton
                          size="sm"
                          className="self-end"
                          disabled={!note.trim()}
                          onClick={() => {
                            fireMockAction();
                            setNote("");
                          }}
                        >
                          Save Note
                        </ActionButton>
                      </div>
                    </>
                  ) : role === "seller" ? (
                    <ActionButton onClick={fireMockAction}>Contact Support</ActionButton>
                  ) : (
                    <>
                      {notification.reason === "new_order" && order?.status === "pending" && (
                        <ActionButton variant="danger" onClick={fireMockAction}>Reject</ActionButton>
                      )}
                      {notification.reason === "dispute_opened" && (
                        <ActionButton onClick={fireMockAction}>Contact Support</ActionButton>
                      )}
                      {!primaryAction && notification.reason !== "dispute_opened" && (
                        <p className="text-center text-[13px] text-zinc-400">No action needed for this notification.</p>
                      )}
                    </>
                  )}
                  {/* The Linked Order card has its own View Order */}
                  {role !== "admin" && !order && <ActionButton onClick={goToOrder}>View Order</ActionButton>}
                </div>
              </DashboardCard>

              <DashboardCard index={3} title="Timeline" autoHeight withBackground={false} className="max-lg:order-4">
                <div className="flex flex-col">
                  {timelineSteps.map((step, i) => {
                    const isLast = i === timelineSteps.length - 1;
                    return (
                      <div key={step.label} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className="mt-1 h-3 w-3 shrink-0 rounded-full bg-green-500" />
                          {!isLast && <div className="my-1 w-px flex-1 bg-white/10" />}
                        </div>
                        <div className="pb-4">
                          <p className="text-[13px] text-zinc-400">
                            ✓ {step.label}
                          </p>
                          <p className="text-[11px] text-zinc-600">{step.date}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </DashboardCard>
            </div>
          </div>
        </DashboardPage>
      </motion.div>
      <ActionBar
        primary={primaryAction ? { label: primaryAction, onClick: runPrimaryAction } : undefined}
        notice={notice ?? undefined}
      />
      {role === "admin" && order && (
        <ActionSheet
          open={assignOpen}
          onClose={() => setAssignOpen(false)}
          label="Assign to New Supplier"
          groups={getSupplierGroups(order, assignTo)}
        />
      )}
    </DashboardLayout>
  );
}
