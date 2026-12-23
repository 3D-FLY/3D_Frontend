import { type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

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

export default function Modal({ onClose, size = "md", children }: ModalProps) {
  // Rendered in <body>: inside the page it would sit below the fixed mobile bars.
  return createPortal(
    <div
      className="fixed inset-0 z-[2000] flex items-center justify-center p-4 font-sans text-white bg-[rgba(149,149,149,0.08)] backdrop-blur-[12px]"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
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
      </div>
    </div>,
    document.body,
  );
}
