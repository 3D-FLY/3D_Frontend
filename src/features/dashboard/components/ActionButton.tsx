import { useRef, type ButtonHTMLAttributes } from "react";
import { useKeepFocus } from "../useKeepFocus.js";

type Variant = "primary" | "secondary" | "danger" | "dangerFilled";
type Size = "sm" | "md";

interface ActionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** primary: the one main action of a screen. secondary: outline. danger: quiet red text. dangerFilled: confirms a red action in a dialog. */
  variant?: Variant;
  size?: Size;
}

const VARIANTS = {
  primary: "bg-green-500 font-bold text-black hover:brightness-110",
  secondary: "border border-white/25 font-semibold text-white hover:border-white/50",
  danger: "font-semibold text-red-400 hover:bg-red-400/10",
  dangerFilled: "bg-red-400 font-bold text-black hover:brightness-110",
};

const SIZES = {
  sm: "min-h-9 px-4 text-[13px] max-md:min-h-11",
  md: "min-h-11 px-5 text-[14px]",
};

/** Same look for links (<a>, <Link>). */
export function actionButtonClass(variant: Variant = "secondary", size: Size = "md"): string {
  return `inline-flex items-center justify-center gap-2 rounded-full whitespace-nowrap transition-all duration-[80ms] motion-safe:active:scale-[0.97] disabled:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-40 ${VARIANTS[variant]} ${SIZES[size]}`;
}

/** Dashboard button. Use one primary per screen and name it after its result ("Mark as Ready"). */
export default function ActionButton({
  variant = "secondary",
  size = "md",
  type = "button",
  className = "",
  ...rest
}: ActionButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  useKeepFocus(ref, Boolean(rest.disabled));
  return (
    <button
      ref={ref}
      type={type}
      className={`${actionButtonClass(variant, size)} ${className}`}
      {...rest}
    />
  );
}
