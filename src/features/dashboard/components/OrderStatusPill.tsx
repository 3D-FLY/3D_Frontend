import { AnimatePresence, motion } from "framer-motion";
import { useMotionPresets } from "../motion.js";
import { ORDER_STATUS_CONFIG, type OrderStatusKey } from "../../../constants/orderStatusConfig.js";

interface OrderStatusPillProps {
  status: OrderStatusKey;
  size?: "sm" | "lg";
}

export default function OrderStatusPill({ status, size = "sm" }: OrderStatusPillProps) {
  const presets = useMotionPresets();
  const cfg = ORDER_STATUS_CONFIG[status];
  if (!cfg) return null;
  return (
    // Old and new status share one grid cell, so a change cross-fades in place.
    <div className="grid">
      <AnimatePresence initial={false}>
      <motion.div key={status} {...presets.fade} className="col-start-1 row-start-1 flex items-center gap-1.5">
      <span className={`h-2 w-2 shrink-0 rounded-full ${cfg.dot}`} />
      <span
        className={`font-semibold uppercase tracking-wide ${cfg.text} ${
          size === "lg" ? "text-sm" : "text-[clamp(12px,1vw,14px)]"
        } truncate`}
      >
        {cfg.label}
      </span>
      </motion.div>
      </AnimatePresence>
    </div>
  );
}
