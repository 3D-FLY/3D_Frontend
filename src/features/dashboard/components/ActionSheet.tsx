import { useEffect, useRef, type RefObject } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import ActionButton from "./ActionButton.js";
import { useMotionPresets } from "../motion.js";

export interface ActionSheetItem {
  label: string;
  /** Quiet second line. */
  detail?: string;
  onSelect: () => void;
  /** Status dot class, e.g. ORDER_STATUS_CONFIG[key].dot. */
  dot?: string;
  selected?: boolean;
  danger?: boolean;
}

export interface ActionSheetGroup {
  title?: string;
  items: ActionSheetItem[];
}

interface ActionSheetProps {
  open: boolean;
  onClose: () => void;
  /** Accessible name of the sheet. */
  label: string;
  groups: ActionSheetGroup[];
  /** Gets focus back on close. Defaults to whatever had focus when the sheet opened. */
  returnFocusRef?: RefObject<HTMLButtonElement | null>;
}

/** List of choices in a popup: from the bottom edge on phones, centered from md up. */
export default function ActionSheet({ open, onClose, label, groups, returnFocusRef }: ActionSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const presets = useMotionPresets();
  // On wide screens the sheet is a centered dialog, so it moves like one.
  const isWide = window.matchMedia("(min-width: 768px)").matches;
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const trigger = returnFocusRef?.current ?? (document.activeElement as HTMLElement | null);
    const buttons = () => Array.from(sheetRef.current?.querySelectorAll("button") ?? []);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    (sheetRef.current?.querySelector<HTMLElement>("[aria-current=true]") ?? buttons()[0])?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
      if (e.key !== "Tab") return;
      const all = buttons();
      const edge = e.shiftKey ? all[0] : all[all.length - 1];
      if (document.activeElement === edge) {
        e.preventDefault();
        (e.shiftKey ? all[all.length - 1] : all[0])?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      trigger?.focus();
    };
  }, [open, returnFocusRef]);

  return createPortal(
    // While it closes, a second tap must not choose again.
    <div className={open ? "" : "pointer-events-none"}>
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[2000] flex items-end justify-center md:items-center font-sans text-white">
          <motion.div {...presets.backdrop} className="absolute inset-0 bg-black/60" onClick={() => onClose()} />
          <motion.div
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            {...(isWide ? presets.dialog : presets.sheet)}
            className="relative max-h-[80svh] w-full max-w-md overflow-y-auto rounded-t-2xl md:rounded-2xl border border-white/10 bg-zinc-900 px-4 pt-5 pb-[calc(env(safe-area-inset-bottom)+16px)]"
          >
            {groups.filter((g) => g.items.length > 0).map((group, i) => (
              <div key={group.title ?? i} className="mb-3 border-b border-white/10 pb-3">
                {group.title && <p className="px-3 pb-1 text-[12px] font-semibold text-zinc-400">{group.title}</p>}
                {group.items.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    aria-current={item.selected ? "true" : undefined}
                    onClick={() => {
                      onClose();
                      if (!item.selected) item.onSelect();
                    }}
                    className={`flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-left text-[14px] font-medium transition-colors hover:bg-white/[0.06] ${item.danger ? "text-red-400" : "text-zinc-100"}`}
                  >
                    {item.dot && <span className={`h-2 w-2 shrink-0 rounded-full ${item.dot}`} />}
                    <span className="flex-1">
                      {item.label}
                      {item.detail && <span className="block text-[12px] text-zinc-400">{item.detail}</span>}
                    </span>
                    {item.selected && <Check size={16} aria-hidden className="text-zinc-400" />}
                  </button>
                ))}
              </div>
            ))}
            <ActionButton className="w-full" onClick={() => onClose()}>Close</ActionButton>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
    </div>,
    document.body,
  );
}
