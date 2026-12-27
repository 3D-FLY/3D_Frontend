import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { useParams, useNavigate } from "react-router-dom";
import { Copy, Check, Box } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import DashboardLayout from "../../../features/dashboard/DashboardLayout.js";
import PaymentStatusPill from "../../../features/dashboard/components/PaymentStatusPill.js";
import DashboardCard from "../../../features/dashboard/components/DashboardCard.js";
import DashboardPage from "../../../features/dashboard/components/DashboardPage.js";
import ActionBar from "../../../features/dashboard/components/ActionBar.js";
import ActionButton from "../../../features/dashboard/components/ActionButton.js";
import ActionMenu from "../../../features/dashboard/components/ActionMenu.js";
import DetailHeader from "../../../features/dashboard/components/DetailHeader.js";
import DetailRow from "../../../features/dashboard/components/DetailRow.js";
import OrderProduct from "../../../features/dashboard/components/OrderProduct.js";
import { getSupplierOrders, type SupplierOrder } from "./mockSupplier.js";
import {
  SUPPLIER_EDITABLE_STATUS_KEYS,
  SUPPLIER_NEXT_ACTION,
  getStatusConfig,
  type OrderStatusKey,
} from "../../../constants/orderStatusConfig.js";
import RejectModal from "../../../features/dashboard/components/RejectModal.js";
import { reportSupplierIssue, updateOrderStatus } from "../../../data/mockOrders.js";
import { MENU_ITEM_FOCUS, useMenu } from "../../../features/dashboard/useMenu.js";
import { useTitleFocusWhenLost } from "../../../features/dashboard/usePageFocus.js";
import { useKeepFocus } from "../../../features/dashboard/useKeepFocus.js";
import { useMotionPresets } from "../../../features/dashboard/motion.js";
import NotFound from "../../../features/dashboard/components/NotFound.js";
import { statusFailedText, useDashboardAction } from "../../../features/dashboard/useDashboardAction.js";

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function SupplierOrderDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<SupplierOrder | undefined>(
    () => getSupplierOrders().find((o) => o.id.replace("#", "") === id),
  );
  const [copied, setCopied] = useState(false);
  const { run, runFromDialog, isBusy, notice } = useDashboardAction();
  useTitleFocusWhenLost(order?.status);
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);
  const presets = useMotionPresets();
  const [rejectModalOpen, setRejectModalOpen]       = useState(false);
  const statusDropdownRef = useRef<HTMLDivElement>(null);
  const statusMenuRef = useRef<HTMLDivElement>(null);
  const statusButtonRef = useRef<HTMLButtonElement>(null);
  useMenu({
    open: statusDropdownOpen,
    onClose: () => setStatusDropdownOpen(false),
    triggerRef: statusButtonRef,
    menuRef: statusMenuRef,
  });
  useKeepFocus(statusButtonRef, id !== undefined && isBusy(`#${id}`), statusMenuRef);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 0 });

  useEffect(() => {
    if (!statusDropdownOpen) return;
    const el = statusDropdownRef.current;
    if (el) {
      const r = el.getBoundingClientRect();
      setMenuPos({ top: r.bottom + 4, left: r.left, width: r.width });
    }
    function handler(e: MouseEvent) {
      const t = e.target as Node;
      if (statusDropdownRef.current?.contains(t) || statusMenuRef.current?.contains(t)) return;
      setStatusDropdownOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [statusDropdownOpen]);

  if (!order) {
    return <NotFound role="supplier" item="Order" backTo="/dashboard/supplier/orders" backLabel="Back to Orders" />;
  }

  const ps = order.printSettings;
  const statusCfg = getStatusConfig(order.status);

  const busy = isBusy(order.id);

  /** Changes the data and this page. Returns the way back for both. */
  const apply = (change: () => () => void, next: OrderStatusKey) => () => {
    const undo = change();
    const show = (status: OrderStatusKey) => setOrder((prev) => (prev ? { ...prev, status } : prev));
    show(next);
    return () => {
      undo();
      show(order.status);
    };
  };

  const updateStatus = (next: OrderStatusKey) => {
    if (next === order.status) return;
    run({
      key: order.id,
      apply: apply(() => updateOrderStatus(order.id, next), next),
      done: `Status changed to ${getStatusConfig(next).label}`,
      failed: statusFailedText(order.id, next),
    });
  };

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(order.shippingAddress).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const nextAction = SUPPLIER_NEXT_ACTION[order.status];
  // A new order is answered with Accept or Reject, so it has no status list.
  const isNew = order.status === "pending";
  const issueLabel = isNew ? "Reject Order" : "Report an Issue";
  const canReportIssue = !["ready", "shipped", "delivered", "cancelled", "issue"].includes(order.status);

  return (
    <DashboardLayout role="supplier">
      <DashboardPage
        header={
          <DetailHeader
            title={`Order ${order.id}`}
            backTo="/dashboard/supplier/orders"
            backLabel="Back to Orders"
            status={order.status}
            action={order.status !== "cancelled" && (
              <ActionMenu
                label="More Actions"
                className="md:hidden"
                groups={[
                  {
                    title: "Change Status",
                    // Issue is reached through Report an Issue, which asks for a reason.
                    items: isNew ? [] : SUPPLIER_EDITABLE_STATUS_KEYS.filter((s) => s !== "issue").map((s) => ({
                      label: getStatusConfig(s).label,
                      dot: getStatusConfig(s).dot,
                      selected: s === order.status,
                      onSelect: () => updateStatus(s),
                    })),
                  },
                  {
                    items: canReportIssue
                      ? [{ label: issueLabel, danger: true, onSelect: () => setRejectModalOpen(true) }]
                      : [],
                  },
                ]}
              />
            )}
          />
        }
      >
        {/* Below lg the two columns dissolve into one list, sorted by the order-* classes: product, money, shipping, the rest. */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* ─── LEFT COLUMN ─────────────────────────────────────────── */}
          <div className="flex flex-col gap-6 max-lg:contents lg:col-span-2">
            <DashboardCard title="Product" autoHeight withBackground={false} className="max-lg:order-2">
              <OrderProduct name={order.productName} detail={order.material} {...(order.productImage && { image: order.productImage })}>
                <DetailRow label="Color">
                  <span
                    className="inline-block h-3.5 w-3.5 rounded-full border border-white/40"
                    style={{ backgroundColor: order.colorHex }}
                  />
                  {order.color}
                </DetailRow>
                <DetailRow label="Quantity">×{order.quantity}</DetailRow>
              </OrderProduct>
            </DashboardCard>

            <DashboardCard title="Print Settings" autoHeight withBackground={false} className="max-lg:order-6">
              <div className="flex flex-col">
                <DetailRow label="Tech">{ps.tech}</DetailRow>
                <DetailRow label="Material">{ps.material}</DetailRow>
                <DetailRow label="Layer Height">{ps.layerHeight} mm</DetailRow>
                <DetailRow label="Shells">{ps.shells}</DetailRow>
                <DetailRow label="Infill">{ps.infill}% — {ps.infillPattern}</DetailRow>
                <DetailRow label="Support">{ps.support ? "ON" : "OFF"}</DetailRow>
                <DetailRow label="Brim">{ps.brim}</DetailRow>
              </div>
            </DashboardCard>

            <DashboardCard title="Supplier Instructions" autoHeight withBackground={false} className="max-lg:order-7">
              <div className="flex flex-col gap-3">
                <div>
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    For supplier use only — not visible to customers
                  </p>
                  <ul className="flex flex-col gap-1.5 text-[12px] text-white/50">
                    <li>• <span className="text-white/70">Assembly</span> — if the product has multiple parts that need to be joined</li>
                    <li>• <span className="text-white/70">Print orientation</span> — preferred direction for best results</li>
                    <li>• <span className="text-white/70">Finishing</span> — sanding, painting, coating requirements</li>
                    <li>• <span className="text-white/70">Special packaging</span> — fragile parts, protective wrapping</li>
                  </ul>
                </div>
                {order.supplierInstructionImages.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {order.supplierInstructionImages.map((src, i) => (
                      <div key={i} className="aspect-square overflow-hidden rounded-xl border border-white/10 bg-zinc-800">
                        <img src={src} alt={`Assembly reference ${i + 1}`} className="h-full w-full object-cover" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[12px] italic text-zinc-400">No special instructions for this order.</p>
                )}
              </div>
            </DashboardCard>

            <DashboardCard title="Shipping Address" autoHeight withBackground={false} className="max-lg:order-4">
              <div className="flex items-center justify-between gap-4">
                <span className="min-w-0 text-sm text-zinc-200">{order.shippingAddress}</span>
                <ActionButton size="sm" className="shrink-0" onClick={handleCopyAddress}>
                  {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                  {copied ? "Copied" : "Copy"}
                </ActionButton>
              </div>
            </DashboardCard>
          </div>

          {/* ─── RIGHT COLUMN ────────────────────────────────────────── */}
          <div className="flex flex-col gap-6 max-lg:contents lg:col-span-1">
            <DashboardCard title="Status" autoHeight withBackground={false} className="z-20 max-md:hidden max-lg:order-1">
              <div className="flex flex-col gap-3">

                {/* Current status + dropdown */}
                <div ref={statusDropdownRef} className="relative">
                  <button
                    ref={statusButtonRef}
                    type="button"
                    aria-haspopup="menu"
                    aria-expanded={statusDropdownOpen}
                    disabled={busy}
                    onClick={() => setStatusDropdownOpen((o) => !o)}
                    className="disabled:opacity-40 flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 transition-colors hover:bg-white/[0.08]"
                  >
                    <div className="flex items-center gap-2">
                      <span className={`h-2 w-2 rounded-full ${statusCfg.dot}`} />
                      <span className={`text-[13px] font-bold uppercase tracking-wide ${statusCfg.text}`}>
                        {statusCfg.label}
                      </span>
                    </div>
                    <span className="text-[11px] text-zinc-300">Change <span aria-hidden>▾</span></span>
                  </button>

                  {createPortal(
                    <AnimatePresence>
                    {statusDropdownOpen && (
                    <motion.div
                      ref={statusMenuRef}
                      role="menu"
                      aria-label="Status"
                      {...presets.menu}
                      style={{ top: menuPos.top, left: menuPos.left, width: menuPos.width }}
                      className="fixed z-[200] origin-top rounded-xl border border-white/10 bg-[rgba(10,18,12,0.97)] py-1.5 shadow-xl"
                      onMouseDown={(e) => e.stopPropagation()}
                    >
                      {SUPPLIER_EDITABLE_STATUS_KEYS.map((s) => {
                        const optionCfg = getStatusConfig(s);
                        const isActive = s === order.status;
                        return (
                          <button
                            key={s}
                            type="button"
                            role="menuitemradio"
                            aria-checked={isActive}
                            tabIndex={-1}
                            onClick={() => {
                              // An issue needs a reason first.
                              if (s === "issue" && !isActive) setRejectModalOpen(true);
                              else updateStatus(s);
                              setStatusDropdownOpen(false);
                            }}
                            className={`${MENU_ITEM_FOCUS} flex w-full items-center gap-2.5 px-4 py-2.5 text-[12px] font-semibold uppercase tracking-wide transition-colors hover:bg-white/[0.06] ${optionCfg.text} ${isActive ? "opacity-100" : "opacity-80 hover:opacity-100"}`}
                          >
                            <span className={`h-2 w-2 shrink-0 rounded-full ${optionCfg.dot}`} />
                            {optionCfg.label}
                            {isActive && <span aria-hidden className="ml-auto text-[11px]">✓</span>}
                          </button>
                        );
                      })}
                    </motion.div>
                    )}
                    </AnimatePresence>,
                    document.body,
                  )}
                </div>

                {nextAction && (
                  <ActionButton variant="primary" disabled={busy} onClick={() => updateStatus(nextAction.status)}>
                    {nextAction.label}
                  </ActionButton>
                )}

                {canReportIssue && (
                  <ActionButton variant="danger" disabled={busy} onClick={() => setRejectModalOpen(true)}>
                    {issueLabel}
                  </ActionButton>
                )}

                {order.status === "cancelled" && (
                  <p className="text-center text-[12px] text-zinc-400">This order was cancelled.</p>
                )}
              </div>
            </DashboardCard>

            <DashboardCard title="Revenue" autoHeight withBackground={false} className="max-lg:order-3">
              <div className="flex flex-col">
                <DetailRow label="Amount">
                  <span className="text-[14px] font-bold text-green-500">${order.payment.toFixed(2)}</span>
                </DetailRow>
                <DetailRow label="Status">
                  {/* Paid when the order is DONE, as on the Revenues page */}
                  <PaymentStatusPill status={order.status === "delivered" ? "paid" : "pending"} />
                </DetailRow>
                <DetailRow label="Date">
                  <span className="text-[13px] text-zinc-200">{formatDate(order.date)}</span>
                </DetailRow>
              </div>
            </DashboardCard>

            <DashboardCard title="3D File" autoHeight withBackground={false} className="max-lg:order-5">
              {order.modelFileName ? (
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.07]">
                    <Box size={18} className="text-zinc-300" />
                  </div>
                  <span className="min-w-0 flex-1 truncate text-sm text-zinc-200">{order.modelFileName}</span>
                  <ActionButton size="sm" className="shrink-0" disabled title="No file server connected in this demo">
                    Download
                  </ActionButton>
                </div>
              ) : (
                <p className="text-[12px] italic text-zinc-400">No 3D file attached to this product.</p>
              )}
            </DashboardCard>
          </div>
        </div>
      </DashboardPage>

      <ActionBar
        primary={nextAction && { label: nextAction.label, onClick: () => updateStatus(nextAction.status), disabled: busy }}
        notice={notice}
      />

      <AnimatePresence>
        {rejectModalOpen && (
          <RejectModal
            key="reject-modal"
            orderId={order.id}
            rejecting={isNew}
            onClose={() => setRejectModalOpen(false)}
            onSubmit={(reason, isRetry) =>
              runFromDialog(
                {
                  key: order.id,
                  apply: apply(() => reportSupplierIssue(order.id, reason), "issue"),
                  done: `Status changed to ${getStatusConfig("issue").label}`,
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
