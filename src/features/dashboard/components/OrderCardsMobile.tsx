import { type ReactNode } from "react";
import { motion } from "framer-motion";
import { EASE_SOFT, staggerDelay } from "../motion.js";
import OrderStatusPill from "./OrderStatusPill.js";
import type { OrderStatusKey } from "../../../constants/orderStatusConfig.js";

export interface OrderCardItem {
  key: string;
  /** Order number as displayed, e.g. "#0041". */
  number: string;
  /** Main line: store, product… */
  title: string;
  date: string;
  amount: string;
  /** Omit to hide the pill (e.g. Print History, where everything is DONE). */
  status?: OrderStatusKey;
}

interface OrderCardsMobileProps {
  items: OrderCardItem[];
  onSelect: (key: string) => void;
  /** Extra control in the card's top-right corner, e.g. a row menu. */
  renderAction?: (key: string) => ReactNode;
  className?: string;
}

/** Mobile replacement for the orders tables: one tappable card per order. */
export default function OrderCardsMobile({ items, onSelect, renderAction, className = "" }: OrderCardsMobileProps) {
  return (
    <ul className={`m-0 flex list-none flex-col gap-3 p-0 ${className}`}>
      {items.map((item, i) => (
        <motion.li
          key={item.key}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE_SOFT, delay: 0.1 + staggerDelay(i, 0.05) }}
          // An open row menu must sit above the cards that follow it.
          className="relative has-[[data-open=true]]:z-20"
        >
          <button
            type="button"
            onClick={() => onSelect(item.key)}
            className="flex w-full flex-col gap-1.5 rounded-2xl border border-white/10 bg-[rgba(149,149,149,0.1)] px-4 py-3 text-left backdrop-blur-[12px] transition-colors hover:bg-[rgba(149,149,149,0.16)]"
          >
            <div className={`flex w-full items-center justify-between gap-3 ${renderAction ? "pr-9" : ""}`}>
              <span className="text-sm font-semibold text-zinc-100">{item.number}</span>
              {item.status && <OrderStatusPill status={item.status} />}
            </div>
            <span className="max-w-full truncate text-[13px] text-zinc-200">{item.title}</span>
            <div className="flex w-full items-center justify-between gap-3">
              <span className="text-[11px] text-zinc-400">{item.date}</span>
              <span className="text-[13px] font-semibold text-green-500">{item.amount}</span>
            </div>
          </button>
          {renderAction && <div className="absolute top-0 right-1">{renderAction(item.key)}</div>}
        </motion.li>
      ))}
    </ul>
  );
}
