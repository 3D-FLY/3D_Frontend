import type { ReactNode } from "react";

/** Inside a dialog, above its buttons: the action failed and the dialog stays open. */
export default function FailedLine({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="text-[13px] text-red-400">
      {children}
    </p>
  );
}
