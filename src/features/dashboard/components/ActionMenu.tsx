import { useRef, useState } from "react";
import { MoreHorizontal } from "lucide-react";
import ActionSheet, { type ActionSheetGroup } from "./ActionSheet.js";

interface ActionMenuProps {
  /** Accessible name of the button and the sheet. */
  label: string;
  groups: ActionSheetGroup[];
  className?: string;
}

/** "More" button that opens a sheet with the less common actions of a page. */
export default function ActionMenu({ label, groups, className = "" }: ActionMenuProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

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
      <ActionSheet open={open} onClose={() => setOpen(false)} label={label} groups={groups} returnFocusRef={triggerRef} />
    </>
  );
}
