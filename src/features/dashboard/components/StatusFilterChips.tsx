import { motion } from "framer-motion";
import FilterSelect from "./FilterSelect.js";
import { ORDER_STATUS_CONFIG, ORDER_STATUS_KEYS, type OrderStatusKey } from "../../../constants/orderStatusConfig.js";
import { SLIDE_TRANSITION } from "../motion.js";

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

/** Order status filter: chips on desktop, a select with a popup below md. */
export default function StatusFilterChips({ value, onChange, layoutId }: StatusFilterChipsProps) {
  return (
    <>
      <FilterSelect
        className="md:hidden"
        label="Status"
        value={value}
        onChange={onChange}
        options={FILTERS.map((s) => (s === "all" ? { value: s, label: "All" } : { value: s, label: ORDER_STATUS_CONFIG[s].label, dot: ORDER_STATUS_CONFIG[s].dot }))}
      />
      <div className="hidden flex-wrap gap-2 md:flex">
        {FILTERS.map((s) => {
          const isActive = value === s;
          return (
            <button
              key={s}
              type="button"
              aria-pressed={isActive}
              onClick={() => onChange(s)}
              className={[
                "relative shrink-0 rounded-full px-3 py-1 text-[12px] font-semibold uppercase tracking-wide transition-colors",
                isActive
                  ? "text-green-500"
                  : "border border-white/10 bg-transparent text-zinc-400 hover:border-white/20 hover:text-zinc-200",
              ].join(" ")}
            >
              {isActive && (
                <motion.span
                  layoutId={layoutId}
                  className="absolute inset-0 rounded-full border border-green-500/40 bg-green-500/15"
                  transition={SLIDE_TRANSITION}
                />
              )}
              <span className="relative z-10">{s === "all" ? "All" : ORDER_STATUS_CONFIG[s].label}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}
