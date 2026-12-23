import { useState } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";
import ActionButton from "../../../features/dashboard/components/ActionButton.js";

/** Asks why an order can't be fulfilled. Rendered in <body> so the fixed mobile bars don't cover it. */
export default function RejectModal({
  orderId,
  onClose,
  onSubmit,
}: {
  orderId: string;
  onClose: () => void;
  onSubmit: (reason: string) => void;
}) {
  const [reason, setReason] = useState("");
  const [sent, setSent]     = useState(false);

  const handleSubmit = () => {
    if (!reason.trim()) return;
    onSubmit(reason);
    setSent(true);
    setTimeout(onClose, 2000);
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
        aria-label="Report Issue / Reject Order"
        initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        exit={{ opacity: 0, y: 12, filter: "blur(6px)" }}
        transition={{ duration: 0.32, ease: "easeOut" }}
        className="relative z-10 w-full max-w-md rounded-2xl border border-white/10 bg-[rgba(10,18,12,0.97)] p-6 shadow-2xl flex flex-col gap-5"
      >

        <div className="flex items-center gap-3">
          <AlertTriangle size={18} className="text-red-400 shrink-0" />
          <h2 className="text-base font-bold uppercase tracking-widest text-white">
            Report Issue / Reject Order
          </h2>
        </div>

        {/* Order ref */}
        <div className="rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3">
          <span className="text-[11px] uppercase tracking-wider text-white/40">Order</span>
          <p className="mt-0.5 text-sm font-semibold text-white">{orderId}</p>
        </div>

        {/* Reason textarea */}
        <div className="flex flex-col gap-2">
          <label className="text-[11px] font-bold uppercase tracking-wider text-white/40">
            Describe the issue
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Explain why you cannot fulfill this order..."
            rows={4}
            className="w-full resize-none rounded-xl border border-white/10 bg-dark px-4 py-3 text-sm text-white outline-none placeholder:text-[11px] placeholder:uppercase placeholder:tracking-wider placeholder:text-white/25 transition-colors focus:border-red-400/40"
          />
        </div>

        {/* Contact support note */}
        <p className="text-[11px] text-white/30">
          After submitting, our support team will review this and contact you if needed.
        </p>

        {sent ? (
          <p className="text-center text-sm font-semibold text-green-500">✓ Issue reported. The admin has been notified.</p>
        ) : (
          <div className="flex gap-3">
            <ActionButton className="flex-1" onClick={onClose}>Cancel</ActionButton>
            <ActionButton variant="dangerFilled" className="flex-1" onClick={handleSubmit} disabled={!reason.trim()}>
              Submit Issue
            </ActionButton>
          </div>
        )}
      </motion.div>
    </motion.div>,
    document.body,
  );
}
