import { useState } from "react";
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
import OrderStatusPill from "./OrderStatusPill.js";
import {
  mockNotifications,
  mockLinkedOrders,
  NOTIFICATION_STATUS_DOT,
  NOTIFICATION_STATUS_LABEL,
  type NotificationReason,
} from "../../../data/mockNotifications.js";
import type { SidebarRole } from "./Sidebar.js";
import { roleInboxPath } from "./Sidebar.js";

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

const DISPUTE_ELIGIBLE: NotificationReason[] = ["supplier_rejected", "shipping_issue"];
const SUPPLIER_ASSIGNABLE: NotificationReason[] = ["supplier_rejected", "no_supplier"];
const SUPPLIER_DISPLAY_ONLY: NotificationReason[] = ["payment_received", "order_cancelled"];

/** The one main action, if this notification has one. */
function getPrimaryAction(role: SidebarRole, reason: NotificationReason): string | undefined {
  if (role === "admin") return SUPPLIER_ASSIGNABLE.includes(reason) ? "Assign to New Supplier" : undefined;
  if (role === "seller") return DISPUTE_ELIGIBLE.includes(reason) ? "Open Dispute" : undefined;
  if (reason === "new_order") return "Accept Order";
  return reason === "deadline_soon" ? "Mark as Shipped" : undefined;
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
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [note, setNote] = useState("");

  const notification = mockNotifications.find((a) => a.id === id && a.role === role);

  if (!notification) {
    return <NotFound role={role} />;
  }

  const linkedOrder = mockLinkedOrders[notification.orderId];

  const fireMockAction = () => {
    setActionMsg("Action sent successfully.");
    setTimeout(() => setActionMsg(null), 2000);
  };

  const goToOrder = () => {
    const rawId = notification.orderId.replace("#", "");
    if (role === "admin") {
      navigate(`/dashboard/admin/orders/${rawId}`);
    } else {
      navigate(`/dashboard/${role}/orders/${rawId}`);
    }
  };

  const primaryAction = getPrimaryAction(role, notification.reason);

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
                {linkedOrder ? (
                  <div className="flex flex-col">
                    <DetailRow label="Product">
                      <span className="text-[13px] text-zinc-200">{linkedOrder.product}</span>
                    </DetailRow>
                    <DetailRow label="Supplier">
                      <span className="text-[13px] text-zinc-200">{linkedOrder.supplier}</span>
                    </DetailRow>
                    <DetailRow label="Status">
                      <OrderStatusPill status={linkedOrder.status} />
                    </DetailRow>
                    <DetailRow label="Total">
                      <span className="text-[13px] font-semibold text-green-500">
                        ${linkedOrder.total.toFixed(2)}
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
                    <ActionButton variant="primary" className="max-md:hidden" onClick={fireMockAction}>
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
                      {notification.reason === "new_order" && (
                        <ActionButton variant="danger" onClick={fireMockAction}>Reject</ActionButton>
                      )}
                      {notification.reason === "dispute_opened" && (
                        <ActionButton onClick={fireMockAction}>Contact Support</ActionButton>
                      )}
                      {SUPPLIER_DISPLAY_ONLY.includes(notification.reason) && (
                        <p className="text-center text-[13px] text-zinc-400">No action needed for this notification.</p>
                      )}
                    </>
                  )}
                  {/* The Linked Order card has its own View Order */}
                  {role !== "admin" && !linkedOrder && <ActionButton onClick={goToOrder}>View Order</ActionButton>}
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
        primary={primaryAction ? { label: primaryAction, onClick: fireMockAction } : undefined}
        notice={actionMsg ? { text: actionMsg } : undefined}
      />
    </DashboardLayout>
  );
}
