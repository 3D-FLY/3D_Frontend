import type { CSSProperties } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useMotionPresets } from "../motion.js";
import ActionButton from "./ActionButton.js";
import { MOBILE_BOTTOM_NAV_H } from "./MobileBottomNav.js";

export interface ActionBarNotice {
  text: string;
  onUndo?: () => void;
  /** Of a failed action. Such a message stays, so give it `onClose` too. */
  onRetry?: () => void;
  onClose?: () => void;
}

interface ActionBarProps {
  /** The next step. Shown only below md, where it stays above the bottom nav. */
  primary?: { label: string; onClick: () => void; disabled?: boolean } | undefined;
  /** Short result message, at every width. */
  notice?: ActionBarNotice | undefined;
}

/** Fixed main action and result message. In <body>, because an animated page wrapper breaks position: fixed. */
export default function ActionBar({ primary, notice }: ActionBarProps) {
  const presets = useMotionPresets();
  return (
    <>
      {/* Keeps the end of the page clear of the fixed button */}
      {primary && <div aria-hidden className="h-14 md:hidden" />}
      {createPortal(
        <div
          className={`pointer-events-none fixed inset-x-0 bottom-[calc(var(--bar-bottom)+env(safe-area-inset-bottom))] z-40 flex flex-col items-center gap-3 px-4 pt-6 pb-3 font-sans text-white md:bottom-6 md:z-[1200] ${
            primary ? "max-md:bg-gradient-to-t max-md:from-dark max-md:from-60% max-md:to-transparent" : ""
          }`}
          style={{ "--bar-bottom": `${MOBILE_BOTTOM_NAV_H}px` } as CSSProperties}
        >
          <div role="status" className="flex w-full justify-center">
            <AnimatePresence>
            {notice && (
              <motion.div {...presets.notice} className="pointer-events-auto flex w-full max-w-md items-center justify-between gap-3 min-h-12 rounded-2xl border border-white/15 bg-zinc-800 py-1 pr-2 pl-4 shadow-xl">
                <span className="text-[13px] text-zinc-100">{notice.text}</span>
                {notice.onUndo && (
                  <ActionButton size="sm" className="border-transparent" onClick={notice.onUndo}>
                    Undo
                  </ActionButton>
                )}
                {(notice.onRetry || notice.onClose) && (
                  <span className="flex shrink-0 items-center">
                    {notice.onRetry && (
                      <ActionButton size="sm" className="border-transparent px-3" onClick={notice.onRetry}>
                        Try Again
                      </ActionButton>
                    )}
                    {notice.onClose && (
                      <button
                        type="button"
                        aria-label="Close message"
                        onClick={notice.onClose}
                        className="flex h-11 w-9 items-center justify-center rounded-full text-zinc-400 transition-colors hover:text-white max-md:w-11"
                      >
                        <X size={16} aria-hidden />
                      </button>
                    )}
                  </span>
                )}
              </motion.div>
            )}
            </AnimatePresence>
          </div>
          <AnimatePresence initial={false}>
          {primary && (
            <motion.div {...presets.notice} className="w-full md:hidden">
              <ActionButton
                variant="primary"
                className="pointer-events-auto min-h-12 w-full disabled:opacity-100 disabled:brightness-75"
                disabled={primary.disabled}
                onClick={primary.onClick}
              >
                {primary.label}
              </ActionButton>
            </motion.div>
          )}
          </AnimatePresence>
        </div>,
        document.body,
      )}
    </>
  );
}
