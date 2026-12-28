import type { ReactNode } from "react";

interface DetailRowProps {
  label: string;
  children: ReactNode;
  className?: string;
}

/** One label + value line inside a detail-page card. */
export default function DetailRow({ label, children, className = "" }: DetailRowProps) {
  return (
    <div className={`flex items-start justify-between gap-4 border-b border-white/5 py-2.5 last:border-0 ${className}`}>
      <span className="shrink-0 pt-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400">
        {label}
      </span>
      <div className="flex min-w-0 flex-wrap items-center justify-end gap-1.5 text-right text-[13px] font-medium text-zinc-200 [overflow-wrap:anywhere]">
        {children}
      </div>
    </div>
  );
}
