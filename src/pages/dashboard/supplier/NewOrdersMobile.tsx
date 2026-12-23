import { useState } from "react";
import ActionButton from "../../../features/dashboard/components/ActionButton.js";
import { Link } from "react-router-dom";
import OrderStatusPill from "../../../features/dashboard/components/OrderStatusPill.js";
import type { OrderStatusKey } from "../../../constants/orderStatusConfig.js";
import type { SupplierOrder } from "./mockSupplier.js";

interface NewOrdersMobileProps {
  /** Pending and accepted orders. */
  orders: SupplierOrder[];
  onStatusChange: (id: string, next: OrderStatusKey) => void;
  onReject: (id: string) => void;
}

/**
 * Mobile home list of orders waiting for the supplier.
 * An accepted order stays here with Start Printing until printing begins, so it can't be forgotten.
 */
export default function NewOrdersMobile({ orders, onStatusChange, onReject }: NewOrdersMobileProps) {
  // Accept can be undone only for orders accepted during this visit.
  const [undoable, setUndoable] = useState<string[]>([]);
  const [announcement, setAnnouncement] = useState("");

  const change = (order: SupplierOrder, next: OrderStatusKey, message: string) => {
    onStatusChange(order.id, next);
    setUndoable((ids) => (next === "accepted" ? [...ids, order.id] : ids.filter((id) => id !== order.id)));
    setAnnouncement(`Order ${order.id} ${message}`);
  };

  const sorted = [
    ...orders.filter((o) => o.status === "pending"),
    ...orders.filter((o) => o.status === "accepted"),
  ];

  return (
    <>
      <p aria-live="polite" className="sr-only">{announcement}</p>
      {sorted.length === 0 ? (
        <p className="text-[13px] text-zinc-400">No new orders.</p>
      ) : (
        <ul className="-my-4 list-none divide-y divide-white/10 p-0">
          {sorted.map((o) => (
            <li key={o.id} className="flex flex-col gap-3 py-4">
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
                      onClick={() => onReject(o.id)} className="flex-1"
                    >
                      Reject
                    </ActionButton>
                    <ActionButton onClick={() => change(o, "accepted", "accepted")} variant="primary" className="flex-1">
                      Accept
                    </ActionButton>
                  </>
                ) : (
                  <>
                    {undoable.includes(o.id) && (
                      <button
                        type="button"
                        onClick={() => change(o, "pending", "moved back to pending")}
                        className="min-h-11 px-4 text-[13px] font-semibold text-zinc-400 hover:text-white"
                      >
                        Undo
                      </button>
                    )}
                    <ActionButton
                      onClick={() => change(o, "in_production", "is now printing")} variant="primary" className="flex-1"
                    >
                      Start Printing
                    </ActionButton>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
