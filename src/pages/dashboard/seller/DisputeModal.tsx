import { useState } from "react";
import ActionButton from "../../../features/dashboard/components/ActionButton.js";
import Modal from "../../../features/dashboard/components/Modal.js";
import OrderStatusPill from "../../../features/dashboard/components/OrderStatusPill.js";
import type { OrderStatusKey } from "../../../constants/orderStatusConfig.js";
import FailedLine from "../../../features/dashboard/components/FailedLine.js";
import { useDialogSubmit } from "../../../features/dashboard/useDashboardAction.js";

interface DisputeModalProps {
  order: { id: string; productName: string; status: OrderStatusKey; total: number };
  onClose: () => void;
  /** Resolves to false when it failed. */
  onSubmit: (isRetry: boolean) => Promise<boolean>;
}

/** Asks the seller what is wrong with an order. Used by the orders list and the order page. */
export default function DisputeModal({ order, onClose, onSubmit }: DisputeModalProps) {
  const [text, setText] = useState("");
  const { sending, failed, submit, close } = useDialogSubmit(onSubmit, onClose);

  return (
    <Modal label="Open Dispute" onClose={close} size="sm">
      <h2 className="text-lg font-extrabold uppercase italic tracking-wide text-white">
        Open Dispute
      </h2>

      <div className="flex flex-col gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] uppercase tracking-wider text-zinc-400">Order</span>
          <span className="text-sm text-white">{order.id}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[11px] uppercase tracking-wider text-zinc-400">Product</span>
          <span className="text-sm text-white">{order.productName}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[11px] uppercase tracking-wider text-zinc-400">Status</span>
          <OrderStatusPill status={order.status} />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[11px] uppercase tracking-wider text-zinc-400">Total</span>
          <span className="text-sm text-white">${order.total.toFixed(2)}</span>
        </div>
      </div>

      <div className="border-t border-white/10" />

      <div className="flex flex-col gap-2">
        <label htmlFor="dispute-text" className="text-[11px] uppercase tracking-wider text-zinc-400">
          Describe the issue
        </label>
        <textarea
          id="dispute-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Please describe the issue with this order in detail..."
          rows={5}
          readOnly={sending}
          className="w-full resize-none rounded-xl border border-white/10 bg-dark px-4 py-3 text-sm text-white outline-none placeholder:text-[11px] placeholder:uppercase placeholder:tracking-wider placeholder:text-zinc-400 transition-colors focus:border-yellow-400/40"
        />
      </div>

      {failed && <FailedLine>{`Couldn't send the dispute for ${order.id}. Try again.`}</FailedLine>}
      <div className="flex items-center justify-end gap-3">
        <ActionButton onClick={close} disabled={sending}>Cancel</ActionButton>
        <ActionButton disabled={sending || !text.trim()} onClick={submit} variant="primary">
          {sending ? "Sending…" : failed ? "Try Again" : "Submit Dispute"}
        </ActionButton>
      </div>
    </Modal>
  );
}
