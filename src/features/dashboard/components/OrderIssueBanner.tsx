import type { ReactNode } from "react";
import { AlertTriangle } from "lucide-react";

interface OrderIssueBannerProps {
  title: string;
  detail: string;
  action?: ReactNode;
  className?: string;
}

/** Shown at the top of an order page when the order has an issue. */
export default function OrderIssueBanner({ title, detail, action, className = "" }: OrderIssueBannerProps) {
  return (
    <div className={`flex gap-3 rounded-xl border border-red-400/30 bg-red-400/10 p-4 ${className}`}>
      <AlertTriangle size={18} className="mt-0.5 shrink-0 text-red-400" aria-hidden />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-[12px] font-bold uppercase tracking-[0.08em] text-red-400">{title}</span>
        <p className="text-sm leading-relaxed text-zinc-200">{detail}</p>
        {action}
      </div>
    </div>
  );
}
