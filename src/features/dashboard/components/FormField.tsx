import { useId, type CSSProperties, type HTMLInputTypeAttribute } from "react";

/** Dashboard text field / select surface (same look as the Settings page, not the landing `Input`). On phones 44px high, with 16px text so iPhone does not zoom in. */
export const DASHBOARD_INPUT_CLASS =
  "w-full rounded-md border border-white/10 bg-[rgba(5,10,7,0.7)] px-3 py-2 text-sm text-white placeholder:text-zinc-400 outline-none transition-colors max-md:min-h-11 max-md:text-base";
export const DASHBOARD_LABEL_CLASS =
  "block text-[11px] font-bold uppercase tracking-[0.12em] text-zinc-400 mb-1.5";

/** Message under a field. For controls that are not a `FormField`. */
export function FieldError({ id, message }: { id?: string; message?: string | undefined }) {
  if (!message) return null;
  return <p id={id} className="mt-1 text-[12px] text-red-400">{message}</p>;
}

interface FormFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Renders a `<select>` when set to "select" (then `options` is required). Default: text input. */
  as?: "input" | "select";
  type?: HTMLInputTypeAttribute;
  autoComplete?: string;
  options?: { value: string; label: string }[];
  placeholder?: string;
  /** Validation message; also turns the border red. */
  error?: string | undefined;
  /** Focus border color. Runtime value (a store/supplier accent), so it is applied inline. */
  accentColor?: string;
  className?: string;
}

/** Label + input/select in the dashboard style. */
export default function FormField({
  label,
  value,
  onChange,
  as = "input",
  type = "text",
  autoComplete,
  options = [],
  placeholder,
  error,
  accentColor = "#5ac422",
  className = "",
}: FormFieldProps) {
  const controlClass = `${DASHBOARD_INPUT_CLASS} ${
    error ? "border-red-400/60!" : "focus:border-[var(--field-accent)]"
  }`;
  const id = useId();
  const errorId = `${id}-error`;
  const shared = {
    id,
    value,
    className: controlClass,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? errorId : undefined,
  };
  const style = { "--field-accent": accentColor } as CSSProperties;

  return (
    <div className={className}>
      <label htmlFor={id} className={DASHBOARD_LABEL_CLASS}>{label}</label>
      {as === "select" ? (
        <select
          {...shared}
          onChange={(e) => onChange(e.target.value)}
          style={style}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          {...shared}
          type={type}
          autoComplete={autoComplete}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          style={style}
        />
      )}
      <FieldError id={errorId} message={error} />
    </div>
  );
}
