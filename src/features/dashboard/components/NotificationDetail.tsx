import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { useParams, useNavigate } from "react-router-dom";
import DashboardLayout from "../DashboardLayout.js";
import DashboardCard from "./DashboardCard.js";
import DashboardPage from "./DashboardPage.js";
import ActionBar from "./ActionBar.js";
import ActionButton from "./ActionButton.js";
import DetailHeader from "./DetailHeader.js";
import DetailRow from "./DetailRow.js";
import ActionSheet from "./ActionSheet.js";
import { SUPPLIER_ASSIGNABLE, getSupplierGroups, reassignOrder } from "../assignSupplier.js";
import OrderStatusPill from "./OrderStatusPill.js";
import {
  DISPUTE_ELIGIBLE,
  mockNotifications,
  resolveNotification,
  NOTIFICATION_STATUS_DOT,
  NOTIFICATION_STATUS_LABEL,
  NOTIFICATION_STATUS_TEXT,
  type Notification,
} from "../../../data/mockNotifications.js";
import { mockOrders, openOrderDispute, reportSupplierIssue, updateOrderStatus, type Order } from "../../../data/mockOrders.js";
import { getProductById } from "../../../data/mockProducts.js";
import { getSupplierById } from "../../../data/mockSuppliers.js";
import { SUPPLIER_NEXT_ACTION, getStatusConfig } from "../../../constants/orderStatusConfig.js";
import type { SidebarRole } from "./Sidebar.js";
import { roleInboxPath } from "./Sidebar.js";
import { money } from "../money.js";
import NotFound from "./NotFound.js";
import RejectModal from "./RejectModal.js";
import { useTitleFocusWhenLost } from "../usePageFocus.js";
import { statusFailedText, useDashboardAction } from "../useDashboardAction.js";

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

const ASSIGN = "Assign to New Supplier";
const RESOLVE = "Mark as Resolved";

/** The one main action, if there is still something to do. A supplier's action is the next step of the order itself. */
function getPrimaryAction({ role, reason, status }: Notification, order: Order | undefined): string | undefined {
  if (status === "resolved") return undefined;
  // Admin can always resolve by hand; it is the main action only when no other one fits.
  if (role === "admin") return order && SUPPLIER_ASSIGNABLE.includes(reason) ? ASSIGN : RESOLVE;
  if (!order) return undefined;
  if (role === "seller") return status === "open" && DISPUTE_ELIGIBLE.includes(reason) ? "Open Dispute" : undefined;
  return reason === "new_order" || reason === "deadline_soon" ? SUPPLIER_NEXT_ACTION[order.status]?.label : undefined;
}

interface NotificationDetailProps {
  role: SidebarRole;
}

export default function NotificationDetail({ role }: NotificationDetailProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  // The data changes in place; every step of an action re-renders the page.
  const { run, runFromDialog, isBusy, notice } = useDashboardAction();
  const [assignOpen, setAssignOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [note, setNote] = useState("");

  const notification = mockNotifications.find((a) => a.id === id && a.role === role);
  useTitleFocusWhenLost(notification?.status);

  if (!notification) {
    return <NotFound role={role} item="Notification" backTo={roleInboxPath(role)} backLabel="Back to Notifications" />;
  }

  const order = mockOrders.find((o) => o.id === notification.orderId);

  const busy = isBusy(notification.id);

  // Contacting someone and saving a note change nothing in the demo.
  const fireMockAction = () =>
    run({
      key: notification.id,
      apply: () => {},
      done: "Action sent successfully.",
      failed: "Couldn't send. Try again.",
    });

  const saveNote = () =>
    run({
      key: notification.id,
      // The text comes back when it was not saved.
      apply: () => {
        setNote("");
        return () => setNote(note);
      },
      done: "Note saved",
      failed: "Couldn't save the note. Try again.",
    });

  const assignTo = (supplierId: string, name: string) => {
    if (!order) return;
    run({
      key: notification.id,
      apply: () => reassignOrder(order, supplierId),
      done: `Sent to ${name}`,
      failed: `Couldn't send ${order.id} to ${name}. Try again.`,
    });
  };

  const resolve = () =>
    run({
      key: notification.id,
      apply: () => resolveNotification(notification.id),
      done: "Marked as Resolved",
      failed: "Couldn't mark as resolved. Try again.",
    });

  const runPrimaryAction = () => {
    if (primaryAction === RESOLVE) return resolve();
    if (!order) return;
    if (role === "admin") {
      setAssignOpen(true);
    } else if (role === "seller") {
      run({
        key: notification.id,
        apply: () => openOrderDispute(order.id),
        done: "Dispute opened",
        failed: `Couldn't open a dispute for ${order.id}. Try again.`,
      });
    } else {
      const next = SUPPLIER_NEXT_ACTION[order.status];
      if (!next) return;
      run({
        key: notification.id,
        apply: () => updateOrderStatus(order.id, next.status),
        done: `Order is now ${getStatusConfig(next.status).label}`,
        failed: statusFailedText(order.id, next.status),
      });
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
      <DashboardPage
        header={
          <DetailHeader
            title={notification.title}
            backTo={roleInboxPath(role)}
            backLabel="Back to Notifications"
            // On desktop the status stays in the details card.
            badge={
              <span className={`flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wide md:hidden ${NOTIFICATION_STATUS_TEXT[notification.status]}`}>
                <span className={`h-2 w-2 shrink-0 rounded-full ${NOTIFICATION_STATUS_DOT[notification.status]}`} />
                {NOTIFICATION_STATUS_LABEL[notification.status]}
              </span>
            }
          />
        }
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* ─── LEFT COLUMN ─────────────────────────────────────────── */}
          <div className="flex flex-col gap-6 max-lg:contents">
            <DashboardCard title="Notification Details" autoHeight withBackground={false} className="max-lg:order-1">
              <div className="flex flex-col">
                <DetailRow label="Order #">
                  <span className="font-mono text-[13px] text-zinc-200">{notification.orderId}</span>
                </DetailRow>
                <DetailRow label="Status" className="max-md:hidden">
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

            <DashboardCard title="Linked Order" autoHeight withBackground={false} className="max-lg:order-3">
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
                <p className="text-sm text-zinc-400">No linked order data available.</p>
              )}
            </DashboardCard>
          </div>

          {/* ─── RIGHT COLUMN ────────────────────────────────────────── */}
          <div className="flex flex-col gap-6 max-lg:contents">
            <DashboardCard title="Actions" autoHeight withBackground={false} className="max-lg:order-2">
              <div className="flex flex-col gap-3">
                {/* Below md the primary action is the fixed button of ActionBar */}
                {primaryAction && (
                  <ActionButton variant="primary" className="max-md:hidden" disabled={busy} onClick={runPrimaryAction}>
                    {primaryAction}
                  </ActionButton>
                )}
                {role === "admin" ? (
                  <>
                    {primaryAction === ASSIGN && (
                      <ActionButton disabled={busy} onClick={resolve}>{RESOLVE}</ActionButton>
                    )}
                    <ActionButton disabled={busy} onClick={fireMockAction}>Contact Seller</ActionButton>
                    <ActionButton disabled={busy} onClick={fireMockAction}>Contact Supplier</ActionButton>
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
                        className="w-full resize-none rounded-xl border border-white/10 bg-dark px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-zinc-400 focus:border-green-500/40"
                      />
                      <ActionButton
                        size="sm"
                        className="self-end"
                        disabled={busy || !note.trim()}
                        onClick={saveNote}
                      >
                        Save Note
                      </ActionButton>
                    </div>
                  </>
                ) : role === "seller" ? (
                  <ActionButton disabled={busy} onClick={fireMockAction}>Contact Support</ActionButton>
                ) : (
                  <>
                    {notification.reason === "new_order" && order?.status === "pending" && (
                      <ActionButton variant="danger" disabled={busy} onClick={() => setRejectOpen(true)}>Reject Order</ActionButton>
                    )}
                    {notification.reason === "dispute_opened" && (
                      <ActionButton disabled={busy} onClick={fireMockAction}>Contact Support</ActionButton>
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

            <DashboardCard title="Timeline" autoHeight withBackground={false} className="max-lg:order-4">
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
                        <p className="text-[11px] text-zinc-400">{step.date}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </DashboardCard>
          </div>
        </div>
      </DashboardPage>
      <ActionBar
        primary={primaryAction ? { label: primaryAction, onClick: runPrimaryAction, disabled: busy } : undefined}
        notice={notice}
      />
      {role === "admin" && order && (
        <ActionSheet
          open={assignOpen}
          onClose={() => setAssignOpen(false)}
          label={ASSIGN}
          groups={getSupplierGroups(order, assignTo)}
        />
      )}
      <AnimatePresence>
        {rejectOpen && order && (
          <RejectModal
            key="reject-modal"
            orderId={order.id}
            rejecting
            onClose={() => setRejectOpen(false)}
            onSubmit={(reason, isRetry) =>
              runFromDialog(
                {
                  key: notification.id,
                  apply: () => reportSupplierIssue(order.id, reason),
                  done: `Order ${order.id} rejected`,
                  failed: "",
                },
                isRetry,
              )
            }
          />
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}
