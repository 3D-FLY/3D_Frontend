import { Link } from "react-router-dom";
import { LOADING_VALUE_CLASS } from "../pageLoading.js";

export interface SummaryFigure {
  label: string;
  value: string | number;
  /** Line under the number, e.g. "+12% from last month". */
  trend?: string;
  /** Green when true, quiet grey otherwise. */
  trendUp?: boolean;
  /** Page the figure opens. */
  to?: string;
}

interface SummaryCardProps {
  figures: SummaryFigure[];
  className?: string;
  loading?: boolean;
}

/** One glass card with 2–3 equal figures side by side. Opens every mobile dashboard home. */
export default function SummaryCard({ figures, className = "", loading = false }: SummaryCardProps) {
  return (
    <div
      className={`flex w-full items-stretch divide-x divide-white/10 rounded-2xl border border-white/10 bg-[rgba(149,149,149,0.1)] py-4 backdrop-blur-[12px] ${className}`}
    >
      {figures.map((figure) => {
        const content = (
          <>
            {/* Takes the spare height, so the numbers line up when one label wraps */}
            <span className="flex flex-1 items-center text-[11px] font-semibold uppercase tracking-[0.06em] text-zinc-400">{figure.label}</span>
            <span aria-hidden={loading} className={`text-[28px] font-bold leading-[1.1] text-white ${loading ? LOADING_VALUE_CLASS : ""}`}>{figure.value}</span>
            {figure.trend && (
              <span className={`text-[12px] font-semibold ${loading ? "invisible" : figure.trendUp ? "text-green-500" : "text-zinc-400"}`}>
                {figure.trend}
              </span>
            )}
          </>
        );
        const cellClass = "flex min-w-0 flex-1 flex-col items-center justify-between gap-1.5 px-2 text-center";
        return figure.to ? (
          <Link key={figure.label} to={figure.to} className={`${cellClass} transition-opacity hover:opacity-80`}>
            {content}
          </Link>
        ) : (
          <div key={figure.label} className={cellClass}>
            {content}
          </div>
        );
      })}
    </div>
  );
}
