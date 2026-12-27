import { type ReactNode } from "react";

interface StatusBadgeGridProps {
  children: ReactNode;
  className?: string;
}

/** KPI tile grid: 2 per row on mobile (fixed tile height), 2 columns at md and 4 at xl. Set `--tile-min-h` for taller desktop rows. */
export default function StatusBadgeGrid({ children, className = "" }: StatusBadgeGridProps) {
  return (
    <div
      className={`grid w-full grid-cols-2 auto-rows-[110px] gap-3 md:min-h-[180px] md:auto-rows-[minmax(var(--tile-min-h,0px),auto)] md:gap-6 xl:grid-cols-4 ${className}`}
    >
      {children}
    </div>
  );
}
