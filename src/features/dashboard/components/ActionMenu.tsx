import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Check, MoreHorizontal } from "lucide-react";
import ActionButton from "./ActionButton.js";
import { EASE_SOFT } from "../motion.js";

export interface ActionMenuItem {
  label: string;
  onSelect: () => void;
  /** Status dot class, e.g. ORDER_STATUS_CONFIG[key].dot. */
  dot?: string;
  selected?: boolean;
  danger?: boolean;
}

interface ActionMenuProps {
  /** Accessible name of the button and the sheet. */
  label: string;
  groups: { title?: string; items: ActionMenuItem[] }[];
  className?: string;
}

/** "More" button that opens a bottom sheet with the less common actions of a page. */
export default function ActionMenu({ label, groups, className = "" }: ActionMenuProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    const buttons = () => Array.from(sheetRef.current?.querySelectorAll("button") ?? []);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    buttons()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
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
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/10 text-zinc-300 transition-colors hover:border-white/30 hover:text-white ${className}`}
      >
        <MoreHorizontal size={20} />
      </button>
      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div
              className="fixed inset-0 z-[2000] flex items-end justify-center font-sans text-white"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
              <motion.div
                ref={sheetRef}
                role="dialog"
                aria-modal="true"
                aria-label={label}
                initial={{ y: 40 }}
                animate={{ y: 0 }}
                exit={{ y: 40 }}
                transition={{ duration: 0.25, ease: EASE_SOFT }}
                className="relative max-h-[80svh] w-full max-w-md overflow-y-auto rounded-t-2xl border border-white/10 bg-zinc-900 px-4 pt-5 pb-[calc(env(safe-area-inset-bottom)+16px)]"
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
                          setOpen(false);
                          if (!item.selected) item.onSelect();
                        }}
                        className={`flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-left text-[14px] font-medium transition-colors hover:bg-white/[0.06] ${item.danger ? "text-red-400" : "text-zinc-100"}`}
                      >
                        {item.dot && <span className={`h-2 w-2 shrink-0 rounded-full ${item.dot}`} />}
                        <span className="flex-1">{item.label}</span>
                        {item.selected && <Check size={16} aria-hidden className="text-zinc-400" />}
                      </button>
                    ))}
                  </div>
                ))}
                <ActionButton className="w-full" onClick={() => setOpen(false)}>Close</ActionButton>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}
