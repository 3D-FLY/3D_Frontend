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

  return (
    <ul className="-my-4 list-none divide-y divide-white/10 p-0">
      <AnimatePresence initial={false}>
      {sorted.length === 0 && (
        <motion.li key="empty" {...presets.row}>
          <EmptyLine>No new orders.</EmptyLine>
        </motion.li>
      )}
      {sorted.map((o) => (
        <motion.li key={o.id} {...presets.row}>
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
