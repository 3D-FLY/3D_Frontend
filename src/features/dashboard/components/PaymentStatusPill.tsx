export type PaymentStatus = "paid" | "pending" | "failed";

// Same color meanings as order statuses: green done, orange waiting for someone to act, red problem.
const PAYMENT_STATUS_CONFIG: Record<PaymentStatus, { label: string; text: string; dot: string }> = {
  paid:    { label: "Paid",    text: "text-green-400",  dot: "bg-green-400" },
  pending: { label: "Pending", text: "text-orange-400", dot: "bg-orange-400" },
  failed:  { label: "Failed",  text: "text-red-400",    dot: "bg-red-400" },
};

/** Status of a payment, invoice or payout, in every role. */
export default function PaymentStatusPill({ status }: { status: PaymentStatus }) {
  const cfg = PAYMENT_STATUS_CONFIG[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wide ${cfg.text}`}>
      <span className={`h-2 w-2 shrink-0 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}
