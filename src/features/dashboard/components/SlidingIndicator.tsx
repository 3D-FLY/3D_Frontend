import { useEffect, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { SLIDE_TRANSITION } from "../motion.js";

// Every page renders its own layout, so a bar is rebuilt on each navigation.
// The last position is kept here, so the new bar can start from where the old one was.
const lastIndexById = new Map<string, number>();

/** Position the group had before this render's page opened (the current one on first load). */
export function usePreviousIndex(id: string, index: number): number {
  const [previous] = useState(() => lastIndexById.get(id) ?? index);
  useEffect(() => {
    lastIndexById.set(id, index);
  }, [id, index]);
  return previous;
}

interface SlidingIndicatorProps {
  /** Active position; -1 hides the indicator. */
  index: number;
  previousIndex: number;
  count: number;
  /** The visible mark, placed inside a slot as wide as one item. */
  children: ReactNode;
}

/** Mark that slides to the active item in a row of equal-width items. The row must be `relative`. */
export default function SlidingIndicator({ index, previousIndex, count, children }: SlidingIndicatorProps) {
  const from = previousIndex >= 0 ? previousIndex : index;
  const to = index >= 0 ? index : from;
  return (
    <motion.span
      aria-hidden
      className="pointer-events-none absolute inset-y-0 left-0 flex"
      style={{ width: `${100 / count}%` }}
      initial={{ x: `${from * 100}%`, opacity: previousIndex >= 0 ? 1 : 0 }}
      animate={{ x: `${to * 100}%`, opacity: index >= 0 ? 1 : 0 }}
      transition={SLIDE_TRANSITION}
    >
      {children}
    </motion.span>
  );
}
