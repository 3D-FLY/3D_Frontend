import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle } from "lucide-react";
import { motion, useIsPresent } from "framer-motion";
import { useMotionPresets } from "../../../features/dashboard/motion.js";
import ActionButton from "../../../features/dashboard/components/ActionButton.js";
import useModalBehavior from "../../../components/ui/useModalBehavior.js";
import { initialDialogFocus } from "../../../features/dashboard/dialogFocus.js";
import FailedLine from "../../../features/dashboard/components/FailedLine.js";
import { useDialogSubmit } from "../../../features/dashboard/useDashboardAction.js";

/** Asks why the supplier rejects a new order, or what is wrong with an accepted one. Rendered in <body> so the fixed mobile bars don't cover it. */
export default function RejectModal({
  orderId,
  rejecting,
  onClose,
  onSubmit,
}: {
  orderId: string;
  /** A new order is rejected; an accepted one gets an issue report. */
  rejecting: boolean;
  onClose: () => void;
  /** Resolves to false when it failed. */
  onSubmit: (reason: string, isRetry: boolean) => Promise<boolean>;
}) {
  const [reason, setReason] = useState("");
  const presets = useMotionPresets();
  // While it fades out, a second tap must not submit again.
  const isOpen = useIsPresent();
  const title = rejecting ? "Reject Order" : "Report an Issue";

  const { sending, failed, submit, close } = useDialogSubmit((isRetry) => onSubmit(reason.trim(), isRetry), onClose);
  const panelRef = useRef<HTMLDivElement>(null);
  useModalBehavior({ open: isOpen, panelRef, onClose: close, getInitialFocus: initialDialogFocus });

  return createPortal(
    <motion.div
      {...presets.backdrop}
      className={`${isOpen ? "" : "pointer-events-none "}fixed inset-0 z-[2000] font-sans text-white flex items-center justify-center p-4`}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={close} />
      <motion.div
        ref={panelRef}
        role="dialog"
        tabIndex={-1}
        aria-modal="true"
        aria-label={title}
        {...presets.dialog}
        className="outline-none relative z-10 w-full max-w-md rounded-2xl border border-white/10 bg-[rgba(10,18,12,0.97)] p-6 shadow-2xl flex flex-col gap-5"
      >

        <div className="flex items-center gap-3">
          <AlertTriangle size={18} aria-hidden className="text-red-400 shrink-0" />
          <h2 className="text-base font-bold uppercase tracking-widest text-white">
            {title}
          </h2>
        </div>

        {/* Order ref */}
        <div className="rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3">
          <span className="text-[11px] uppercase tracking-wider text-zinc-400">Order</span>
          <p className="mt-0.5 text-sm font-semibold text-white">{orderId}</p>
        </div>

        {/* Reason textarea */}
        <div className="flex flex-col gap-2">
          <label htmlFor="reject-reason" className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
            {rejecting ? "Reason" : "Describe the issue"}
          </label>
          <textarea
            id="reject-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Explain why you cannot fulfill this order..."
            rows={4}
            readOnly={sending}
            className="w-full resize-none rounded-xl border border-white/10 bg-dark px-4 py-3 text-sm text-white outline-none placeholder:text-[11px] placeholder:uppercase placeholder:tracking-wider placeholder:text-zinc-400 transition-colors focus:border-red-400/40"
          />
        </div>

        {/* Contact support note */}
        <p className="text-[11px] text-zinc-400">
          The platform team will see this and can send the order to another supplier.
        </p>

        {failed && <FailedLine>{`Couldn't ${rejecting ? `reject ${orderId}` : "send the report"}. Try again.`}</FailedLine>}
        <div className="flex gap-3">
          <ActionButton className="flex-1" onClick={close} disabled={sending}>Cancel</ActionButton>
          <ActionButton variant="dangerFilled" className="flex-1" onClick={submit} disabled={sending || !reason.trim()}>
            {sending ? "Sending…" : failed ? "Try Again" : rejecting ? "Reject Order" : "Submit Issue"}
          </ActionButton>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}
