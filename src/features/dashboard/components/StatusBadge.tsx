import { ChevronRight } from "lucide-react";
import type { StatusAccentColor } from "../../../constants/orderStatusConfig.js";
import { LOADING_VALUE_CLASS } from "../pageLoading.js";

interface StatusBadgeProps {
  count: string | number;
  label: string;
  accentColor?: StatusAccentColor;
  color?: string;
  className?: string;
  onClick?: () => void;
  loading?: boolean;
}

/** Mobile number size by text length, so long values (e.g. "$12,345") still fit. Desktop keeps its own size. */
function mobileNumberClass(text: string): string {
  if (text.length <= 4) return "max-md:text-[clamp(26px,28cqw,42px)]";
  if (text.length <= 6) return "max-md:text-[clamp(20px,24cqw,36px)]";
  return "max-md:text-[clamp(16px,19cqw,30px)]";
}

const accentClasses: Record<StatusAccentColor, string> = {
  green: "text-green-400",
  yellow: "text-yellow-400",
  orange: "text-orange-400",
  blue: "text-sky-400",
  red: "text-red-400",
  grey: "text-zinc-400",
};

export default function StatusBadge({
  count,
  label,
  accentColor = "green",
  color,
  className = "",
  onClick,
  loading = false,
}: StatusBadgeProps) {
  // The real number at once: counting up from 0 looks as if nothing is waiting.
  const display = typeof count === "number" ? count.toLocaleString("en-US") : count;

  const Tag = onClick ? "button" : "div";

  return (
    <Tag
      data-enter=""
      {...(onClick ? { type: "button" as const, onClick } : {})}
      className={`flex h-full w-full flex-col items-center justify-center gap-2 text-center max-md:@container max-md:gap-2.5 max-md:rounded-2xl max-md:border max-md:border-white/10 max-md:bg-[rgba(149,149,149,0.1)] max-md:px-3 max-md:py-4 md:py-2 ${
        onClick ? "cursor-pointer transition-opacity md:hover:opacity-80" : ""
      } ${className}`}
    >
      {/* Desktop: the box holds only the number and the label sits under it. Mobile: the whole tile is the box. */}
      <span className="max-md:contents md:@container md:flex md:h-[80%] md:w-full md:items-center md:justify-center md:rounded-2xl md:border md:border-white/10 md:bg-[rgba(149,149,149,0.1)] md:px-3 md:py-4">
        <span
          className={`block max-w-full min-w-0 text-[clamp(16px,17cqw,48px)] md:max-w-[90%] ${mobileNumberClass(String(display))} font-extrabold leading-none ${color ? "" : accentClasses[accentColor]} ${loading ? LOADING_VALUE_CLASS : ""}`}
          aria-hidden={loading}
          style={color ? { color } : undefined}
        >
          {display}
        </span>
      </span>
      <span className="flex max-w-full items-center justify-center gap-1 text-[clamp(11px,1vw,14px)] font-semibold uppercase tracking-[0.05em] text-zinc-100 max-md:leading-tight">
        {label}
        {/* The arrow marks tiles that open something (mobile only) */}
        {onClick && <ChevronRight size={14} aria-hidden className="shrink-0 text-zinc-400 md:hidden" />}
      </span>
    </Tag>
  );
}
