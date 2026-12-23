import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Copy, Check, Box } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import DashboardLayout from "../../../features/dashboard/DashboardLayout.js";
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
  getStatusConfig,
  type OrderStatusKey,
} from "../../../constants/orderStatusConfig.js";
import RejectModal from "./RejectModal.js";
import { updateOrderStatus } from "../../../data/mockOrders.js";

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

/** The next step of an order; the button is named after its result. */
const NEXT_ACTION: Partial<Record<OrderStatusKey, { status: OrderStatusKey; label: string }>> = {
  pending: { status: "accepted", label: "Accept Order" },
  accepted: { status: "in_production", label: "Start Printing" },
  in_production: { status: "ready", label: "Mark as Ready" },
  ready: { status: "shipped", label: "Mark as Shipped" },
};

function NotFound() {
  const navigate = useNavigate();
  return (
    <DashboardLayout role="supplier">
      <div className="flex flex-col items-center justify-center gap-4 py-24">
        <p className="text-sm text-zinc-400">Order not found.</p>
        <button
          type="button"
          onClick={() => navigate("/dashboard/supplier/orders")}
          className="flex items-center gap-2 text-sm text-green-500 hover:underline"
        >
          <ArrowLeft size={15} /> Back to Orders
        </button>
      </div>
    </DashboardLayout>
  );
}

export default function SupplierOrderDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<SupplierOrder | undefined>(
    () => getSupplierOrders().find((o) => o.id.replace("#", "") === id),
  );
  const [copied, setCopied] = useState(false);
  // Status before the last change; set while the Undo message is on screen.
  const [undoStatus, setUndoStatus] = useState<OrderStatusKey | null>(null);
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);
  const [rejectModalOpen, setRejectModalOpen]       = useState(false);
  const [rejectReason, setRejectReason]             = useState("");
  const statusDropdownRef = useRef<HTMLDivElement>(null);
  const statusMenuRef = useRef<HTMLDivElement>(null);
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

  useEffect(() => {
    if (!undoStatus) return;
    const timer = setTimeout(() => setUndoStatus(null), 8000);
    return () => clearTimeout(timer);
  }, [undoStatus, order?.status]);

  if (!order) {
    return <NotFound />;
  }

  const ps = order.printSettings;
  const statusCfg = getStatusConfig(order.status);

  const applyStatus = (next: OrderStatusKey) => {
    updateOrderStatus(order.id, next);
    setOrder((prev) => (prev ? { ...prev, status: next } : prev));
  };

  const updateStatus = (next: OrderStatusKey) => {
    if (next === order.status) return;
    setUndoStatus(order.status);
    applyStatus(next);
  };

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(order.shippingAddress).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const nextAction = NEXT_ACTION[order.status];
  const canReportIssue = !["ready", "shipped", "delivered", "cancelled"].includes(order.status);

  return (
    <DashboardLayout role="supplier">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full"
      >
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
                      items: SUPPLIER_EDITABLE_STATUS_KEYS.filter((s) => s !== "issue").map((s) => ({
                        label: getStatusConfig(s).label,
                        dot: getStatusConfig(s).dot,
                        selected: s === order.status,
                        onSelect: () => updateStatus(s),
                      })),
                    },
                    {
                      items: canReportIssue
                        ? [{ label: "Report an Issue", danger: true, onSelect: () => setRejectModalOpen(true) }]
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
              <DashboardCard index={0} title="Product" autoHeight withBackground={false} className="max-lg:order-2">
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

              <DashboardCard index={1} title="Print Settings" autoHeight withBackground={false} className="max-lg:order-6">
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

              <DashboardCard index={2} title="Supplier Instructions" autoHeight withBackground={false} className="max-lg:order-7">
                <div className="flex flex-col gap-3">
                  <div>
                    <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-white/40">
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
                    <p className="text-[12px] italic text-white/30">No special instructions for this order.</p>
                  )}
                </div>
              </DashboardCard>

              <DashboardCard index={3} title="Shipping Address" autoHeight withBackground={false} className="max-lg:order-4">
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
              <DashboardCard index={4} title="Status" autoHeight withBackground={false} className="z-20 max-md:hidden max-lg:order-1">
                <div className="flex flex-col gap-3">

                  {/* Current status + dropdown */}
                  <div ref={statusDropdownRef} className="relative">
                    <button
                      type="button"
                      onClick={() => setStatusDropdownOpen((o) => !o)}
                      className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 transition-colors hover:bg-white/[0.08]"
                    >
                      <div className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${statusCfg.dot}`} />
                        <span className={`text-[13px] font-bold uppercase tracking-wide ${statusCfg.text}`}>
                          {statusCfg.label}
                        </span>
                      </div>
                      <span className="text-[11px] text-white/30">Change ▾</span>
                    </button>

                    {statusDropdownOpen && createPortal(
                      <motion.div
                        ref={statusMenuRef}
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        style={{ top: menuPos.top, left: menuPos.left, width: menuPos.width }}
                        className="fixed z-[200] origin-top rounded-xl border border-white/10 bg-[rgba(10,18,12,0.97)] py-1.5 shadow-xl"
                        onMouseDown={(e) => e.stopPropagation()}
                      >
                        {SUPPLIER_EDITABLE_STATUS_KEYS.map((s, i) => {
                          const optionCfg = getStatusConfig(s);
                          const isActive = s === order.status;
                          return (
                            <motion.button
                              key={s}
                              type="button"
                              initial={{ opacity: 0, x: -8 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.18, ease: "easeOut", delay: i * 0.03 }}
                              onMouseDown={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                updateStatus(s);
                                setStatusDropdownOpen(false);
                              }}
                              className={`flex w-full items-center gap-2.5 px-4 py-2.5 text-[12px] font-semibold uppercase tracking-wide transition-colors hover:bg-white/[0.06] ${optionCfg.text} ${isActive ? "opacity-100" : "opacity-60 hover:opacity-100"}`}
                            >
                              <span className={`h-2 w-2 shrink-0 rounded-full ${optionCfg.dot}`} />
                              {optionCfg.label}
                              {isActive && <span className="ml-auto text-[10px]">✓</span>}
                            </motion.button>
                          );
                        })}
                      </motion.div>,
                      document.body,
                    )}
                  </div>

                  {nextAction && (
                    <ActionButton variant="primary" onClick={() => updateStatus(nextAction.status)}>
                      {nextAction.label}
                    </ActionButton>
                  )}

                  {canReportIssue && (
                    <ActionButton variant="danger" onClick={() => setRejectModalOpen(true)}>
                      Report an Issue
                    </ActionButton>
                  )}

                  {order.status === "cancelled" && (
                    <p className="text-center text-[12px] text-zinc-500">This order was cancelled.</p>
                  )}
                </div>
              </DashboardCard>

              <DashboardCard index={5} title="Revenue" autoHeight withBackground={false} className="max-lg:order-3">
                <div className="flex flex-col">
                  <DetailRow label="Amount">
                    <span className="text-[14px] font-bold text-green-500">${order.payment.toFixed(2)}</span>
                  </DetailRow>
                  <DetailRow label="Status">
                    <span className={order.status === "shipped" || order.status === "ready" || order.status === "delivered" ? "text-[13px] font-semibold text-green-500" : "text-[13px] font-semibold text-yellow-400"}>
                      {order.status === "shipped" || order.status === "ready" || order.status === "delivered" ? "Paid" : "Pending"}
                    </span>
                  </DetailRow>
                  <DetailRow label="Date">
                    <span className="text-[13px] text-zinc-200">{formatDate(order.date)}</span>
                  </DetailRow>
                </div>
              </DashboardCard>

              <DashboardCard index={6} title="3D File" autoHeight withBackground={false} className="max-lg:order-5">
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
                  <p className="text-[12px] italic text-white/30">No 3D file attached to this product.</p>
                )}
              </DashboardCard>
            </div>
          </div>
        </DashboardPage>
      </motion.div>

      <ActionBar
        primary={nextAction && { label: nextAction.label, onClick: () => updateStatus(nextAction.status) }}
        notice={
          undoStatus
            ? {
                text: `Status changed to ${statusCfg.label}`,
                onUndo: () => {
                  applyStatus(undoStatus);
                  setUndoStatus(null);
                },
              }
            : undefined
        }
      />

      <AnimatePresence>
        {rejectModalOpen && (
          <RejectModal
            key="reject-modal"
            orderId={order.id}
            onClose={() => { setRejectModalOpen(false); setRejectReason(""); }}
            onSubmit={(reason) => {
              setRejectReason(reason);
              setUndoStatus(null);
              applyStatus("issue");
            }}
          />
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}
