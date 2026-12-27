import { useEffect, useRef } from "react";
import ActionButton from "../../../features/dashboard/components/ActionButton.js";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import OrderStatusPill from "../../../features/dashboard/components/OrderStatusPill.js";
import type { OrderStatusKey } from "../../../constants/orderStatusConfig.js";
import type { SupplierOrder } from "./mockSupplier.js";
import { useMotionPresets } from "../../../features/dashboard/motion.js";
import EmptyLine from "../../../features/dashboard/components/EmptyLine.js";

interface NewOrdersMobileProps {
  /** Pending and accepted orders. */
  orders: SupplierOrder[];
  /** The home page shows the Undo message. */
  onStatusChange: (order: SupplierOrder, next: OrderStatusKey) => void;
  onReject: (id: string) => void;
  isBusy: (id: string) => boolean;
}

/**
 * Mobile home list of orders waiting for the supplier.
 * An accepted order stays here with Start Printing until printing begins, so it can't be forgotten.
 */
export default function NewOrdersMobile({ orders, onStatusChange, onReject, isBusy }: NewOrdersMobileProps) {
  const presets = useMotionPresets();
  const sorted = [
    ...orders.filter((o) => o.status === "pending"),
    ...orders.filter((o) => o.status === "accepted"),
  ];

  // A tapped button disappears with its status. Focus then goes to the same order, or to the next one when the row left.
  const listRef = useRef<HTMLUListElement>(null);
  const shown = sorted.map((o) => `${o.id} ${o.status}`).join();
  const lastShown = useRef(shown);
  useEffect(() => {
    if (lastShown.current === shown) return;
    const before = lastShown.current.split(",");
    lastShown.current = shown;
    const now = shown.split(",");
    const changed = Math.max(before.findIndex((entry) => !now.includes(entry)), 0);
    const id = before[changed]?.split(" ")[0];
    const target = sorted.find((o) => o.id === id) ?? sorted[Math.min(changed, sorted.length - 1)];
    const moveFocus = () => {
      const list = listRef.current;
      const active = document.activeElement;
      const inLeavingRow = list?.contains(active) && !sorted.some((o) => o.id === active?.closest("li")?.dataset.order);
      if (!list || !list.getClientRects().length || !(active === document.body || inLeavingRow)) return;
      list.querySelector<HTMLElement>(target ? `[data-order="${target.id}"] a` : "[data-empty]")?.focus({ preventScroll: true });
    };
    moveFocus();
    // Once more after the row has left: a closing dialog gives focus back to the row's button first.
    const timer = window.setTimeout(moveFocus, 400);
    return () => window.clearTimeout(timer);
  }, [shown]);

  return (
    <ul ref={listRef} className="-my-4 list-none divide-y divide-white/10 p-0">
      <AnimatePresence initial={false}>
      {sorted.length === 0 && (
        <motion.li key="empty" data-empty tabIndex={-1} className="outline-none" {...presets.row}>
          <EmptyLine>No new orders.</EmptyLine>
        </motion.li>
      )}
      {sorted.map((o) => (
        <motion.li key={o.id} data-order={o.id} {...presets.row}>
          <div className="flex flex-col gap-3 py-4">
          <div className="flex items-center justify-between gap-3">
            <Link
              to={`/dashboard/supplier/orders/${o.id.replace("#", "")}`}
              className="flex min-h-11 min-w-0 flex-1 flex-col justify-center gap-0.5"
            >
              <span className="truncate text-[13px] font-semibold text-zinc-100">
                {o.id} · {o.productName}
              </span>
              <span className="truncate text-[12px] text-zinc-400">
                {o.tech} · {o.material} {o.color} · ×{o.quantity} · ${o.payment.toFixed(2)}
              </span>
            </Link>
            {o.status === "accepted" && <OrderStatusPill status="accepted" />}
          </div>
          <div className="flex gap-2">
            {o.status === "pending" ? (
              <>
                <ActionButton
                  disabled={isBusy(o.id)} onClick={() => onReject(o.id)} className="flex-1"
                >
                  Reject
                </ActionButton>
                <ActionButton disabled={isBusy(o.id)} onClick={() => onStatusChange(o, "accepted")} variant="primary" className="flex-1">
                  Accept
                </ActionButton>
              </>
            ) : (
              <ActionButton disabled={isBusy(o.id)} onClick={() => onStatusChange(o, "in_production")} variant="primary" className="flex-1">
                Start Printing
              </ActionButton>
            )}
          </div>
          </div>
        </motion.li>
      ))}
      </AnimatePresence>
    </ul>
  );
}
