import { useRef, type ReactNode } from "react";
import { motion } from "framer-motion";
import { useMotionPresets } from "../motion.js";

interface ListFadeProps {
  /** The active filter. When it changes, the list is replaced with a short fade. */
  id: string;
  children: ReactNode;
}

/** Wraps a filtered list. It doesn't move on the first view, because the page entrance already does that. */
export default function ListFade({ id, children }: ListFadeProps) {
  const presets = useMotionPresets();
  const firstId = useRef(id);
  const changed = useRef(false);
  if (id !== firstId.current) changed.current = true;
  return (
    <motion.div key={id} initial={changed.current ? (presets.fade.initial ?? false) : false} animate={presets.fade.animate ?? {}}>
      {children}
    </motion.div>
  );
}
