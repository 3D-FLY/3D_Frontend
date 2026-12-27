import ActionButton from "../../../features/dashboard/components/ActionButton.js";
import { Link } from "react-router-dom";
import OrderStatusPill from "../../../features/dashboard/components/OrderStatusPill.js";
import type { OrderStatusKey } from "../../../constants/orderStatusConfig.js";
import type { SupplierOrder } from "./mockSupplier.js";

interface NewOrdersMobileProps {
  /** Pending and accepted orders. */
  orders: SupplierOrder[];
  /** The home page shows the Undo message. */
  onStatusChange: (order: SupplierOrder, next: OrderStatusKey) => void;
  onReject: (id: string) => void;
}

/**
 * Mobile home list of orders waiting for the supplier.
 * An accepted order stays here with Start Printing until printing begins, so it can't be forgotten.
 */
export default function NewOrdersMobile({ orders, onStatusChange, onReject }: NewOrdersMobileProps) {
  const sorted = [
    ...orders.filter((o) => o.status === "pending"),
    ...orders.filter((o) => o.status === "accepted"),
  ];

  if (sorted.length === 0) return <p className="text-[13px] text-zinc-400">No new orders.</p>;

  return (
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
                <ActionButton onClick={() => onStatusChange(o, "accepted")} variant="primary" className="flex-1">
                  Accept
                </ActionButton>
              </>
            ) : (
              <ActionButton onClick={() => onStatusChange(o, "in_production")} variant="primary" className="flex-1">
                Start Printing
              </ActionButton>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
