import { useState, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import ActionButton from "./ActionButton.js";
import OrderStatusPill from "./OrderStatusPill.js";
import type { OrderStatusKey } from "../../../constants/orderStatusConfig.js";
import EmptyLine from "./EmptyLine.js";

export interface OrderRow {
  /** Order number as displayed, e.g. "#0041". */
  id: string;
  /** Small line under the number: date, store… */
  detail: string;
  status?: OrderStatusKey;
  /** Shown instead of the order status, e.g. a payment status. */
  badge?: ReactNode;
  amount: string;
}

const COLLAPSED_COUNT = 5;

interface OrderRowsProps {
  orders: OrderRow[];
  onSelect: (id: string) => void;
  className?: string;
}

/** Order list (first five, then Show All) inside a card on detail pages. For a full orders page use DashboardTable + OrderCardsMobile. */
export default function OrderRows({ orders, onSelect, className = "" }: OrderRowsProps) {
  const [expanded, setExpanded] = useState(false);
  if (orders.length === 0) return <EmptyLine className={className}>No orders yet.</EmptyLine>;
  const visible = expanded ? orders : orders.slice(0, COLLAPSED_COUNT);
  return (
    <div className={className}>
    <ul className="m-0 list-none divide-y divide-white/10 p-0">
      {visible.map((o) => (
        <li key={o.id}>
          <button
            type="button"
            onClick={() => onSelect(o.id)}
            className="flex min-h-14 w-full items-center gap-3 py-2 text-left transition-colors hover:bg-white/[0.04]"
          >
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-[13px] font-semibold text-zinc-100">{o.id}</span>
              <span className="truncate text-[12px] text-zinc-400">{o.detail}</span>
            </span>
            <span className="flex shrink-0 flex-col items-end gap-0.5">
              {o.status ? <OrderStatusPill status={o.status} /> : o.badge}
              <span className="text-[13px] font-semibold text-zinc-100">{o.amount}</span>
            </span>
            <ChevronRight size={16} aria-hidden className="shrink-0 text-zinc-500" />
          </button>
        </li>
      ))}
    </ul>
    {orders.length > COLLAPSED_COUNT && (
      <ActionButton size="sm" className="mt-3 w-full" aria-expanded={expanded} onClick={() => setExpanded((v) => !v)}>
        {expanded ? "Show Less" : `Show All (${orders.length})`}
      </ActionButton>
    )}
    </div>
  );
}
