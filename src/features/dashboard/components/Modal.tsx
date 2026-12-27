import { type ReactNode } from "react";
import { createPortal } from "react-dom";
import { motion, useIsPresent } from "framer-motion";
import { X } from "lucide-react";
import { useMotionPresets } from "../motion.js";

type ModalSize = "sm" | "md" | "lg";

interface ModalProps {
  onClose: () => void;
  size?: ModalSize;
  children: ReactNode;
}

const SIZE: Record<ModalSize, string> = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-2xl",
};

/** Centered dialog. Render it conditionally inside <AnimatePresence>, so it can fade out. */
export default function Modal({ onClose, size = "md", children }: ModalProps) {
  const presets = useMotionPresets();
  // While it fades out, a second tap must not submit again.
  const isOpen = useIsPresent();
  // Rendered in <body>: inside the page it would sit below the fixed mobile bars.
  return createPortal(
    <motion.div
      {...presets.backdrop}
      className={`${isOpen ? "" : "pointer-events-none "}fixed inset-0 z-[2000] flex items-center justify-center p-4 font-sans text-white bg-[rgba(149,149,149,0.08)] backdrop-blur-[12px]`}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        {...presets.dialog}
        className={`relative max-h-full w-full overflow-y-auto ${SIZE[size]} rounded-2xl border border-white/10 bg-[rgba(5,10,7,0.97)] p-6 flex flex-col gap-5 shadow-2xl`}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-white transition-colors"
        >
          <X size={18} />
        </button>
        {children}
      </motion.div>
    </motion.div>,
    document.body,
  );
}
