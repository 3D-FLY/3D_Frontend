import { useNavigate } from "react-router-dom";
import DashboardLayout from "../DashboardLayout.js";
import DashboardPage from "./DashboardPage.js";
import ActionButton from "./ActionButton.js";
import DetailHeader from "./DetailHeader.js";
import FormActions, { SaveButton } from "./FormActions.js";
import FormField from "./FormField.js";
import { checkEmail, checkPhone, checkRequired, useDashboardForm } from "../useDashboardForm.js";

export interface EntityFormValues {
  name: string;
  city: string;
  email: string;
  phone: string;
  plan: string;
  active: boolean;
}

export const EMPTY_ENTITY_FORM: EntityFormValues = {
  name: "",
  city: "",
  email: "",
  phone: "",
  plan: "basic",
  active: true,
};

interface EntityFormPageProps {
  /** Page title, e.g. "Add Supplier". */
  title: string;
  /** Page the Back button, Cancel and a successful save return to. */
  backTo: string;
  backLabel: string;
  /** Accent for the fields and the Active toggle (runtime color, so inline style). */
  accentColor: string;
  /** Show the Plan select (stores only). */
  withPlan?: boolean;
  initial?: EntityFormValues;
  namePlaceholder: string;
  cityPlaceholder: string;
  onSubmit: (values: EntityFormValues) => void;
}

/** Full-page add/edit form for admin entities (suppliers, stores). Replaces the old popups. */
export default function EntityFormPage({
  title,
  backTo,
  backLabel,
  accentColor,
  withPlan = false,
  initial = EMPTY_ENTITY_FORM,
  namePlaceholder,
  cityPlaceholder,
  onSubmit,
}: EntityFormPageProps) {
  const navigate = useNavigate();
  const form = useDashboardForm<EntityFormValues>({
    initial,
    validate: (v) => ({
      name: checkRequired(v.name, "Name"),
      email: checkEmail(v.email, false),
      phone: checkPhone(v.phone),
    }),
    onSave: onSubmit,
  });
  const { active } = form.values;

  const fields = [
    { label: "Name", key: "name", type: "text", placeholder: namePlaceholder },
    { label: "City", key: "city", type: "text", placeholder: cityPlaceholder },
    { label: "Email", key: "email", type: "email", placeholder: "contact@example.com" },
    { label: "Phone", key: "phone", type: "tel", placeholder: "+1-555-000-0000" },
  ] as const;

  return (
    <DashboardLayout role="admin">
      <DashboardPage
        header={<DetailHeader title={title} backTo={backTo} backLabel={backLabel} />}
      >
        <div className="flex max-w-2xl flex-col gap-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {fields.map(({ label, key, type, placeholder }) => (
              <div key={key} data-enter>
                <FormField
                  label={label}
                  type={type}
                  value={form.values[key]}
                  onChange={form.set(key)}
                  placeholder={placeholder}
                  accentColor={accentColor}
                  error={form.errors[key]}
                />
              </div>
            ))}
            {withPlan && (
              <div data-enter>
                <FormField
                  as="select"
                  label="Plan"
                  value={form.values.plan}
                  onChange={form.set("plan")}
                  accentColor={accentColor}
                  options={[
                    { value: "basic", label: "Basic" },
                    { value: "pro", label: "Pro" },
                    { value: "enterprise", label: "Enterprise" },
                  ]}
                />
              </div>
            )}
          </div>

          {/* Active toggle */}
          <div data-enter>
            <div className="flex items-center gap-3">
              <span className="flex-1 text-[11px] font-bold uppercase tracking-[0.12em] text-zinc-400">
                Status
              </span>
              <button
                type="button"
                onClick={() => form.set("active")(!active)}
                role="switch"
                aria-checked={active}
                aria-label="Active"
                className={`relative h-6 w-12 rounded-full max-md:after:absolute max-md:after:-inset-2.5 transition-colors ${active ? "" : "bg-zinc-700"}`}
                style={active ? { backgroundColor: accentColor } : undefined}
              >
                <span
                  className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    active ? "translate-x-6" : "translate-x-0"
                  }`}
                />
              </button>
              <span
                className={`w-14 text-sm font-semibold ${active ? "" : "text-zinc-400"}`}
                style={active ? { color: accentColor } : undefined}
              >
                {active ? "Active" : "Inactive"}
              </span>
            </div>
          </div>

          <div data-enter>
            {/* On phones: Back in the header, and Save above the bottom bar */}
            <div className="flex gap-3 pt-2 max-md:hidden">
              <ActionButton
                onClick={() => navigate(backTo)} className="flex-1"
              >
                Cancel
              </ActionButton>
              <SaveButton form={form} className="flex-1" />
            </div>
          </div>
        </div>
      </DashboardPage>
      <FormActions form={form} alwaysShowSave />
    </DashboardLayout>
  );
}
