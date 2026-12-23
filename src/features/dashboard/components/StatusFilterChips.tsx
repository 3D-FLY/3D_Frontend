import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { ORDER_STATUS_CONFIG, ORDER_STATUS_KEYS, type OrderStatusKey } from "../../../constants/orderStatusConfig.js";

export type StatusFilter = "all" | OrderStatusKey;

/** Reads a `?status=` value; anything unknown means "all". */
export function parseStatusFilter(value: string | null): StatusFilter {
  return ORDER_STATUS_KEYS.find((s) => s === value) ?? "all";
}

// DONE orders have their own Print History list.
const FILTERS: StatusFilter[] = ["all", ...ORDER_STATUS_KEYS.filter((s) => s !== "delivered")];

interface StatusFilterChipsProps {
  value: StatusFilter;
  onChange: (next: StatusFilter) => void;
  /** Unique per page, for the sliding active pill. */
  layoutId: string;
}

/** Order status filter: wraps on desktop, one scrolling line below md. */
export default function StatusFilterChips({ value, onChange, layoutId }: StatusFilterChipsProps) {
  const ref = useRef<HTMLDivElement>(null);

  // Arriving from a status tile, the selected chip may be outside the visible part of the line.
  useEffect(() => {
    const row = ref.current;
    const chip = row?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (row && chip) row.scrollLeft = chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2;
  }, [value]);

  return (
    <div
      ref={ref}
      className="scrollbar-native-hidden relative flex gap-2 max-md:-mx-4 max-md:w-[calc(100%+2rem)] max-md:overflow-x-auto max-md:px-4 md:flex-wrap"
    >
      {FILTERS.map((s) => {
        const isActive = value === s;
        return (
          <button
            key={s}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(s)}
            className={[
              "relative shrink-0 rounded-full px-3 py-1 text-[12px] font-semibold uppercase tracking-wide transition-colors max-md:min-h-11 max-md:px-4",
              isActive
                ? "text-green-500"
                : "border border-white/10 bg-transparent text-zinc-400 hover:border-white/20 hover:text-zinc-200",
            ].join(" ")}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-full border border-green-500/40 bg-green-500/15"
                transition={{ duration: 0.2, ease: "easeOut" }}
              />
            )}
            <span className="relative z-10">{s === "all" ? "All" : ORDER_STATUS_CONFIG[s].label}</span>
          </button>
        );
      })}
    </div>
  );
}
