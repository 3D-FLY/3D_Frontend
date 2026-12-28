import type { ReactNode } from "react";

interface ChartTextProps {
  /** What the chart shows, with its numbers: "Revenues by month: Nov $40, Dec $100". */
  text: string;
  children: ReactNode;
  className?: string;
}

/** Wraps a chart: a screen reader hears one sentence instead of loose axis labels. Set `accessibilityLayer={false}` on the chart. */
export default function ChartText({ text, children, className = "" }: ChartTextProps) {
  return (
    <div className={`relative ${className}`}>
      <p className="sr-only">{text}</p>
      <div aria-hidden className="h-full w-full">{children}</div>
    </div>
  );
}
