import { useEffect, useRef, useState, type Dispatch, type RefObject, type SetStateAction } from "react";
import { sendToServer } from "../../data/demoMode.js";

/** Message per field name. A field without a message is fine. */
export type FormErrors = Record<string, string | undefined>;

export interface DashboardForm<T> {
  values: T;
  /** The values as they were last saved. */
  saved: T;
  setValues: Dispatch<SetStateAction<T>>;
  /** `onChange={form.set("email")}` */
  set: <K extends keyof T>(key: K) => (value: T[K]) => void;
  /** Empty until the first Save that finds a mistake, then follows the typing. */
  errors: FormErrors;
  dirty: boolean;
  /** Same as `dirty`, but right also between a save and the next render. */
  isDirty: () => boolean;
  saving: boolean;
  /** Goes up with every save. */
  savedCount: number;
  submit: () => void;
  /** The last save failed. The values are kept, and the next `submit` is the retry. */
  failed: boolean;
  dismissFailure: () => void;
  /** Where to look for the first wrong field. Needed only outside the page, e.g. in a dialog. */
  rootRef: RefObject<HTMLDivElement | null>;
}

interface DashboardFormOptions<T> {
  initial: T;
  validate?: (values: T) => FormErrors;
  onSave: (values: T) => void;
}

function isSame(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false;
  const [keysA, keysB] = [Object.keys(a), Object.keys(b)];
  return (
    keysA.length === keysB.length &&
    keysA.every((k) => isSame((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]))
  );
}

const hasErrors = (errors: FormErrors) => Object.values(errors).some(Boolean);

/** Values, errors, saving and unsaved changes of a dashboard form. Pair it with `FormActions` on a page. */
export function useDashboardForm<T extends object>({
  initial,
  validate = () => ({}),
  onSave,
}: DashboardFormOptions<T>): DashboardForm<T> {
  const [values, setValues] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [showErrors, setShowErrors] = useState(false);
  const [failedCount, setFailedCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [savedCount, setSavedCount] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const left = useRef(false);

  const dirty = !isSame(values, saved);
  const dirtyRef = useRef(dirty);
  dirtyRef.current = dirty;

  // Leaving during a save drops it; the page asked first.
  useEffect(() => {
    left.current = false;
    return () => {
      left.current = true;
    };
  }, []);

  useEffect(() => {
    if (failedCount === 0) return;
    const root = rootRef.current ?? document.querySelector("main");
    const field = root?.querySelector<HTMLElement>('[aria-invalid="true"]');
    // Centered, so neither the top bar nor the Save button covers it.
    field?.scrollIntoView({ block: "center" });
    field?.focus({ preventScroll: true });
  }, [failedCount]);

  const submit = async () => {
    if (saving) return;
    if (hasErrors(validate(values))) {
      setShowErrors(true);
      setFailedCount((n) => n + 1);
      return;
    }
    setShowErrors(false);
    setSaving(true);
    setFailed(false);
    const ok = await sendToServer(failed);
    if (left.current) return;
    setSaving(false);
    if (!ok) {
      setFailed(true);
      return;
    }
    setSaved(values);
    setSavedCount((n) => n + 1);
    // onSave may leave the page at once, which must not count as leaving with changes.
    dirtyRef.current = false;
    onSave(values);
  };

  return {
    values,
    saved,
    setValues,
    set: (key) => (value) => setValues((v) => ({ ...v, [key]: value })),
    errors: showErrors ? validate(values) : {},
    dirty,
    isDirty: () => dirtyRef.current,
    saving,
    savedCount,
    submit: () => void submit(),
    failed,
    dismissFailure: () => setFailed(false),
    rootRef,
  };
}

// ─── Checks ───────────────────────────────────────────────────────────────────
// Each returns the message to show, or undefined when the value is fine.

export function checkRequired(value: string, label: string): string | undefined {
  return value.trim() ? undefined : `${label} is required`;
}

export function checkEmail(value: string, required = true): string | undefined {
  if (!value.trim()) return required ? "Email is required" : undefined;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? undefined : "Enter a full email, like name@example.com";
}

/** An empty phone number is fine. */
export function checkPhone(value: string): string | undefined {
  if (!value.trim()) return undefined;
  const digits = value.replace(/\D/g, "").length;
  return /^\+?[\d\s().-]+$/.test(value.trim()) && digits >= 7 ? undefined : "Enter a full phone number";
}
