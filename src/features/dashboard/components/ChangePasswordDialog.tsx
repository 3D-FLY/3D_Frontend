import Input from "../../../components/ui/Input.js";
import { useDashboardForm } from "../useDashboardForm.js";
import ActionButton from "./ActionButton.js";
import FailedLine from "./FailedLine.js";
import Modal from "./Modal.js";

const MIN_LENGTH = 8;

interface ChangePasswordDialogProps {
  onClose: () => void;
  onSaved: () => void;
}

/** Change Password for the Settings page of every role. Render it inside <AnimatePresence>. */
export default function ChangePasswordDialog({ onClose, onSaved }: ChangePasswordDialogProps) {
  const form = useDashboardForm({
    initial: { password: "", confirm: "" },
    validate: ({ password, confirm }) => ({
      password: password.length < MIN_LENGTH ? `Use at least ${MIN_LENGTH} characters` : undefined,
      confirm: confirm !== password ? "The passwords are not the same" : undefined,
    }),
    onSave: () => {
      onSaved();
      onClose();
    },
  });

  return (
    <Modal label="Change Password" onClose={onClose} size="sm">
      <h2 className="text-base font-bold uppercase tracking-widest text-white">Change Password</h2>

      <div ref={form.rootRef} className="contents">
        <Input
          label="New Password"
          password
          autoComplete="new-password"
          placeholder="Enter new password"
          value={form.values.password}
          onChange={(e) => form.set("password")(e.target.value)}
          error={form.errors.password ?? ""}
          aria-invalid={Boolean(form.errors.password)}
          wrapperClassName="w-full"
        />
        <Input
          label="Confirm Password"
          password
          autoComplete="new-password"
          placeholder="Confirm new password"
          value={form.values.confirm}
          onChange={(e) => form.set("confirm")(e.target.value)}
          error={form.errors.confirm ?? ""}
          aria-invalid={Boolean(form.errors.confirm)}
          wrapperClassName="w-full"
        />
      </div>

      {form.failed && <FailedLine>Couldn't change the password. Try again.</FailedLine>}
      <div className="flex gap-3 pt-1">
        <ActionButton onClick={onClose} className="flex-1">Cancel</ActionButton>
        <ActionButton onClick={form.submit} disabled={form.saving} variant="primary" className="flex-1">
          {form.saving ? "Saving…" : form.failed ? "Try Again" : "Save"}
        </ActionButton>
      </div>
    </Modal>
  );
}
