import { useState } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";
import ActionButton from "../../../features/dashboard/components/ActionButton.js";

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
  onSubmit: (reason: string) => void;
}) {
  const [reason, setReason] = useState("");
  const title = rejecting ? "Reject Order" : "Report an Issue";

  const handleSubmit = () => {
    if (!reason.trim()) return;
    onSubmit(reason.trim());
    onClose();
  };

  return createPortal(
    <motion.div
      className="fixed inset-0 z-[2000] font-sans text-white flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
    >
      <button
        type="button"
        aria-label="Close"
        className="absolute inset-0 bg-black/60 backdrop-blur-md"
        onClick={onClose}
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        exit={{ opacity: 0, y: 12, filter: "blur(6px)" }}
        transition={{ duration: 0.32, ease: "easeOut" }}
        className="relative z-10 w-full max-w-md rounded-2xl border border-white/10 bg-[rgba(10,18,12,0.97)] p-6 shadow-2xl flex flex-col gap-5"
      >

        <div className="flex items-center gap-3">
          <AlertTriangle size={18} className="text-red-400 shrink-0" />
          <h2 className="text-base font-bold uppercase tracking-widest text-white">
            {title}
          </h2>
        </div>

        {/* Order ref */}
        <div className="rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3">
          <span className="text-[11px] uppercase tracking-wider text-white/40">Order</span>
          <p className="mt-0.5 text-sm font-semibold text-white">{orderId}</p>
        </div>

        {/* Reason textarea */}
        <div className="flex flex-col gap-2">
          <label htmlFor="reject-reason" className="text-[11px] font-bold uppercase tracking-wider text-white/40">
            {rejecting ? "Reason" : "Describe the issue"}
          </label>
          <textarea
            id="reject-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Explain why you cannot fulfill this order..."
            rows={4}
            className="w-full resize-none rounded-xl border border-white/10 bg-dark px-4 py-3 text-sm text-white outline-none placeholder:text-[11px] placeholder:uppercase placeholder:tracking-wider placeholder:text-white/25 transition-colors focus:border-red-400/40"
          />
        </div>

        {/* Contact support note */}
        <p className="text-[11px] text-white/30">
          The platform team will see this and can send the order to another supplier.
        </p>

        <div className="flex gap-3">
          <ActionButton className="flex-1" onClick={onClose}>Cancel</ActionButton>
          <ActionButton variant="dangerFilled" className="flex-1" onClick={handleSubmit} disabled={!reason.trim()}>
            {rejecting ? "Reject Order" : "Submit Issue"}
          </ActionButton>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}
