import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { EASE_SOFT, staggerDelay } from "../motion.js";
import {
  getNotificationCardClasses,
  NOTIFICATION_STATUS_LABEL,
  NOTIFICATION_STATUS_TEXT,
  type NotificationStatus,
} from "../../../data/mockNotifications.js";

export interface NotificationListItemProps {
  orderId: string;
  title: string;
  description?: string;
  status: NotificationStatus;
  onClick: () => void;
  /** Position in the list, used to stagger the entrance animation. */
  index?: number;
  /** Below md: full glass surface, for when the list sits directly on the page background. */
  glassOnMobile?: boolean;
}

export default function NotificationListItem({
  orderId,
  title,
  description,
  status,
  onClick,
  index = 0,
  glassOnMobile = false,
}: NotificationListItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE_SOFT, delay: 0.1 + staggerDelay(index, 0.05) }}
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      className={`${getNotificationCardClasses(status)}${
        glassOnMobile ? " max-md:bg-[rgba(149,149,149,0.1)] max-md:backdrop-blur-[12px]" : ""
      }`}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[clamp(13px,1vw,14.5px)] font-semibold text-zinc-100 md:uppercase md:tracking-wide">
          {orderId} <span className="md:hidden">·</span>
          <span className="max-md:hidden">—</span> {title}
        </span>
        {description && (
          <span className="truncate text-[11px] font-normal text-zinc-300 max-md:text-[12px] max-md:text-zinc-400">
            {description}
          </span>
        )}
        <span className={`text-[11px] font-semibold md:sr-only ${NOTIFICATION_STATUS_TEXT[status]}`}>
          <span className="sr-only">Status: </span>
          {NOTIFICATION_STATUS_LABEL[status]}
        </span>
      </div>

      <ChevronRight size={16} aria-hidden className="shrink-0 text-zinc-400 md:hidden" />
      <span className="shrink-0 text-sm text-zinc-300 max-md:hidden">→</span>
    </motion.div>
  );
}
