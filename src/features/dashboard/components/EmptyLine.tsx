import type { ReactNode } from "react";

/** The one line shown instead of an empty list, card or chart. Say what is missing: "No orders yet." */
export default function EmptyLine({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`py-10 text-center text-sm text-zinc-400 max-md:py-6 ${className}`}>{children}</p>
  );
}
