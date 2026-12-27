import { type ReactNode } from "react";
import { motion } from "framer-motion";
import { EASE_SOFT, SLIDE_TRANSITION, staggerDelay } from "../motion.js";
import { useOpenedInPlace } from "../inPlaceNavigation.js";

interface StaggerItemProps {
  children: ReactNode;
  /** Position in the group; later items enter slightly later. */
  index?: number;
  className?: string;
}

/** Standard staggered entrance (fade + small rise), same as the animated table rows. After an in-place switch it only fades. */
export default function StaggerItem({ children, index = 0, className = "" }: StaggerItemProps) {
  const inPlace = useOpenedInPlace();
  return (
    <motion.div
      initial={{ opacity: 0, y: inPlace ? 0 : 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={inPlace ? SLIDE_TRANSITION : { duration: 0.4, ease: EASE_SOFT, delay: 0.1 + staggerDelay(index, 0.05) }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
