import { useState } from "react";
import ActionButton from "../../../features/dashboard/components/ActionButton.js";
import Modal from "../../../features/dashboard/components/Modal.js";
import OrderStatusPill from "../../../features/dashboard/components/OrderStatusPill.js";
import type { OrderStatusKey } from "../../../constants/orderStatusConfig.js";

interface DisputeModalProps {
  order: { id: string; productName: string; status: OrderStatusKey; total: number };
  onClose: () => void;
  onSubmit: () => void;
}

/** Asks the seller what is wrong with an order. Used by the orders list and the order page. */
export default function DisputeModal({ order, onClose, onSubmit }: DisputeModalProps) {
  const [text, setText] = useState("");

  return (
    <Modal onClose={onClose} size="sm">
      <h2 className="text-lg font-extrabold uppercase italic tracking-wide text-white">
        Open Dispute
      </h2>

      <div className="flex flex-col gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] uppercase tracking-wider text-white/40">Order</span>
          <span className="text-sm text-white">{order.id}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[11px] uppercase tracking-wider text-white/40">Product</span>
          <span className="text-sm text-white">{order.productName}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[11px] uppercase tracking-wider text-white/40">Status</span>
          <OrderStatusPill status={order.status} />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[11px] uppercase tracking-wider text-white/40">Total</span>
          <span className="text-sm text-white">${order.total.toFixed(2)}</span>
        </div>
      </div>

      <div className="border-t border-white/10" />

      <div className="flex flex-col gap-2">
        <label htmlFor="dispute-text" className="text-[11px] uppercase tracking-wider text-white/40">
          Describe the issue
        </label>
        <textarea
          id="dispute-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Please describe the issue with this order in detail..."
          rows={5}
          className="w-full resize-none rounded-xl border border-white/10 bg-dark px-4 py-3 text-sm text-white outline-none placeholder:text-[11px] placeholder:uppercase placeholder:tracking-wider placeholder:text-white/25 transition-colors focus:border-yellow-400/40"
        />
      </div>

      <div className="flex items-center justify-end gap-3">
        <ActionButton onClick={onClose}>Cancel</ActionButton>
        <ActionButton disabled={!text.trim()} onClick={onSubmit} variant="primary">
          Submit Dispute
        </ActionButton>
      </div>
    </Modal>
  );
}
