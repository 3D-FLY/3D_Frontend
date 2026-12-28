import { CircleCheck } from "lucide-react";

/** Mobile home, right under the status tiles: shown when nothing is waiting for this role. */
export default function AllClearLine() {
  return (
    <p className="flex items-center justify-center gap-2 text-center text-[14px] font-semibold text-white md:hidden">
      <CircleCheck size={18} aria-hidden className="shrink-0 text-green-400" />
      All clear. Nothing is waiting for you.
    </p>
  );
}
