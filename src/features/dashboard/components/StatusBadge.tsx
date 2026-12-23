import { useState, useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { EASE_SOFT, staggerDelay } from "../motion.js";

type AccentColor = "green" | "yellow" | "orange" | "blue" | "red";

function useCountUp(target: number, duration = 800): number {
  const reducedMotion = useReducedMotion();
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (reducedMotion) {
      setCount(target);
      return;
    }
    let current = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration, reducedMotion]);
  return count;
}

interface StatusBadgeProps {
  count: string | number;
  label: string;
  accentColor?: AccentColor;
  color?: string;
  className?: string;
  onClick?: () => void;
  /** Position in the tile row, used to stagger the entrance animation. */
  index?: number;
}

/** Mobile number size by text length, so long values (e.g. "$12,345") still fit. Desktop keeps its own size. */
function mobileNumberClass(text: string): string {
  if (text.length <= 4) return "max-md:text-[clamp(26px,28cqw,42px)]";
  if (text.length <= 6) return "max-md:text-[clamp(20px,24cqw,36px)]";
  return "max-md:text-[clamp(16px,19cqw,30px)]";
}

const accentClasses: Record<AccentColor, string> = {
  green: "text-green-400",
  yellow: "text-yellow-400",
  orange: "text-orange-400",
  blue: "text-sky-400",
  red: "text-red-400",
};

export default function StatusBadge({
  count,
  label,
  accentColor = "green",
  color,
  className = "",
  onClick,
  index = 0,
}: StatusBadgeProps) {
  const numericTarget = typeof count === "number" ? count : NaN;
  const animated = useCountUp(isNaN(numericTarget) ? 0 : numericTarget);
  const display = isNaN(numericTarget)
    ? count
    : animated.toLocaleString("en-US");

  const Tag = onClick ? motion.button : motion.div;

  return (
    <Tag
      initial={{ opacity: 0, y: 14, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: EASE_SOFT, delay: staggerDelay(index, 0.07) }}
      {...(onClick ? { type: "button" as const, onClick } : {})}
      className={`@container flex h-full w-full flex-col items-center justify-center gap-2.5 rounded-2xl border border-white/10 bg-[rgba(149,149,149,0.1)] px-3 py-4 text-center ${
        onClick
          ? "cursor-pointer transition-colors hover:border-white/20 hover:bg-[rgba(149,149,149,0.16)]"
          : ""
      } ${className}`}
    >
      <span
        className={`block max-w-full min-w-0 text-[clamp(16px,17cqw,48px)] ${mobileNumberClass(String(display))} font-extrabold leading-none ${color ? "" : accentClasses[accentColor]}`}
        style={color ? { color } : undefined}
      >
        {display}
      </span>
      <span className="flex max-w-full items-center justify-center gap-1 text-[clamp(11px,1vw,14px)] font-semibold uppercase leading-tight tracking-[0.05em] text-zinc-100">
        {label}
        {/* The arrow marks tiles that open something */}
        {onClick && <ChevronRight size={14} aria-hidden className="shrink-0 text-zinc-400" />}
      </span>
    </Tag>
  );
}
