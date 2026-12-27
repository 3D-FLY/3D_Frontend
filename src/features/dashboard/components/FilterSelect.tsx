import { useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import ActionSheet from "./ActionSheet.js";

export interface FilterOption<T extends string> {
  value: T;
  label: string;
  /** Status dot class. */
  dot?: string;
}

interface FilterSelectProps<T extends string> {
  /** What is filtered, e.g. "Status". */
  label: string;
  value: T;
  options: FilterOption<T>[];
  onChange: (next: T) => void;
  className?: string;
}

/** Mobile list filter: a field with the current choice that opens the options in a popup. */
export default function FilterSelect<T extends string>({ label, value, options, onChange, className = "" }: FilterSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const current = options.find((o) => o.value === value);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className={`flex min-h-11 w-full items-center gap-2 rounded-md border border-white/10 bg-[rgba(5,10,7,0.7)] px-4 text-left text-sm transition-colors focus:border-green-500 ${className}`}
      >
        <span className="text-zinc-400">{label}:</span>
        {current?.dot && <span className={`h-2 w-2 shrink-0 rounded-full ${current.dot}`} />}
        <span className="flex-1 truncate font-semibold text-white">{current?.label}</span>
        <ChevronDown size={16} aria-hidden className="shrink-0 text-zinc-400" />
      </button>
      <ActionSheet
        open={open}
        onClose={() => setOpen(false)}
        label={`Filter by ${label}`}
        returnFocusRef={triggerRef}
        groups={[
          {
            title: `Filter by ${label}`,
            items: options.map((o) => ({
              label: o.label,
              selected: o.value === value,
              onSelect: () => onChange(o.value),
              ...(o.dot && { dot: o.dot }),
            })),
          },
        ]}
      />
    </>
  );
}
