import { useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { useBlocker } from "react-router-dom";
import type { DashboardForm } from "../useDashboardForm.js";
import { useNotice } from "../useNotice.js";
import ActionBar from "./ActionBar.js";
import ActionButton from "./ActionButton.js";
import Modal from "./Modal.js";

type FormState = Pick<DashboardForm<object>, "dirty" | "isDirty" | "saving" | "savedCount" | "submit" | "failed" | "dismissFailure">;

/** Save inside the page, from md up. On phones `FormActions` shows its own. */
export function SaveButton({ form, className = "" }: { form: FormState; className?: string }) {
  return (
    <ActionButton variant="primary" className={`max-md:hidden ${className}`} disabled={form.saving} onClick={form.submit}>
      {form.saving ? "Saving…" : "Save"}
    </ActionButton>
  );
}

interface FormActionsProps {
  form: FormState;
  /** Show the phone Save before anything changed. For pages opened in order to save, like Add Supplier. */
  alwaysShowSave?: boolean;
  /** Another message of the page, e.g. "Password changed". */
  notice?: { text: string } | undefined;
}

/** Once per form page: the phone Save above the bottom bar, "Changes saved", and the question before leaving with changes. */
export default function FormActions({ form, alwaysShowSave = false, notice }: FormActionsProps) {
  const [savedNotice, showNotice] = useNotice();
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) => form.isDirty() && currentLocation.pathname !== nextLocation.pathname,
  );

  useEffect(() => {
    if (form.savedCount > 0) showNotice("Changes saved");
  }, [form.savedCount, showNotice]);

  // Reload or closing the tab: the browser asks in its own words.
  useEffect(() => {
    if (!form.dirty) return;
    const ask = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [form.dirty]);

  const stay = () => blocker.reset?.();

  return (
    <>
      <ActionBar
        primary={
          form.dirty || form.saving || alwaysShowSave
            ? { label: form.saving ? "Saving…" : "Save", onClick: form.submit, disabled: form.saving }
            : undefined
        }
        notice={
          form.failed
            ? { text: "Couldn't save your changes. Try again.", onRetry: form.submit, onClose: form.dismissFailure }
            : (notice ?? savedNotice)
        }
      />
      <AnimatePresence>
        {blocker.state === "blocked" && (
          <Modal label="Discard changes?" onClose={stay} size="sm">
            <h2 className="pr-8 text-lg font-semibold text-white">Discard changes?</h2>
            <p className="text-sm text-zinc-300">Your changes on this page are not saved.</p>
            <div className="flex gap-3 pt-1">
              <ActionButton className="flex-1 px-3" onClick={stay} autoFocus>Keep Editing</ActionButton>
              <ActionButton variant="dangerFilled" className="flex-1 px-3" onClick={() => blocker.proceed?.()}>
                Discard
              </ActionButton>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </>
  );
}
