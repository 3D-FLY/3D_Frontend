import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Eye, EyeOff } from "lucide-react";
import DashboardLayout from "../../../features/dashboard/DashboardLayout.js";
import ActionButton, { actionButtonClass } from "../../../features/dashboard/components/ActionButton.js";
import DashboardCard from "../../../features/dashboard/components/DashboardCard.js";
import DashboardPage, { DashboardPageTitle } from "../../../features/dashboard/components/DashboardPage.js";
import ChangePasswordDialog from "../../../features/dashboard/components/ChangePasswordDialog.js";
import FormActions, { SaveButton } from "../../../features/dashboard/components/FormActions.js";
import FormField from "../../../features/dashboard/components/FormField.js";
import {
  checkEmail,
  checkPhone,
  checkRequired,
  useDashboardForm,
  type DashboardForm,
} from "../../../features/dashboard/useDashboardForm.js";
import { useNotice } from "../../../features/dashboard/useNotice.js";
import { sellerSettings } from "../../../data/mockSettings.js";

// ─── Mock store data ──────────────────────────────────────────────────────────

const PLAN = "Pro Plan";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function initialsOf(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

// ─── Section 0: Profile Header (no card) ─────────────────────────────────────

type SettingsForm = DashboardForm<ReturnType<typeof sellerSettings.get>>;

function ProfileHeader({ form }: { form: SettingsForm }) {
  const { photo } = form.values;
  const [hovering, setHovering] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => form.set("photo")(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const initials = initialsOf(form.saved.storeName);

  return (
    <div className="flex items-center gap-10 py-10 max-md:gap-4 max-md:py-2">

        {/* Avatar */}
        <div
          className="relative h-32 w-32 max-md:h-20 max-md:w-20 flex-shrink-0 cursor-pointer rounded-full"
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => setHovering(false)}
          onClick={() => fileRef.current?.click()}
        >
          {photo ? (
            <img
              src={photo}
              alt="Profile"
              className="h-full w-full rounded-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center rounded-full border-2 border-[#5ac422]/40 bg-[#5ac422]/20 select-none">
              <span className="text-4xl max-md:text-2xl font-bold text-[#5ac422]">{initials}</span>
            </div>
          )}

          <AnimatePresence>
            {hovering && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-full bg-black/60"
              >
                <Camera size={28} className="text-white" />
              </motion.div>
            )}
          </AnimatePresence>

          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handlePhoto}
          />
        </div>

        {/* Store info */}
        <div className="flex min-w-0 flex-col gap-4 max-md:gap-2">
          <span className="break-words text-[36px] max-md:text-2xl font-bold leading-none text-white">
            {form.saved.storeName}
          </span>
          <span className="text-lg max-md:truncate max-md:text-sm text-zinc-400">{form.saved.email}</span>
          <span className="w-fit rounded-full border border-[#5ac422]/30 bg-[#5ac422]/15 px-4 py-1.5 text-[13px] font-bold text-[#5ac422]">
            {PLAN}
          </span>
        </div>
    </div>
  );
}

// ─── Section 1: Store Details ─────────────────────────────────────────────────

function StoreDetailsSection({ form, onPasswordSaved }: { form: SettingsForm; onPasswordSaved: () => void }) {
  const [pwVisible, setPwVisible]   = useState(false);
  const [changingPw, setChangingPw] = useState(false);

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormField className="md:col-span-2" label="Store Name" autoComplete="organization" value={form.values.storeName} onChange={form.set("storeName")} error={form.errors.storeName} placeholder="Store Name" />
        <FormField className="md:col-span-2" label="Street" autoComplete="street-address" value={form.values.street} onChange={form.set("street")} error={form.errors.street} placeholder="Street and number" />
        <FormField label="Postal Code" autoComplete="postal-code" value={form.values.postalCode} onChange={form.set("postalCode")} error={form.errors.postalCode} placeholder="Postal code" />
        <FormField label="Country" autoComplete="country-name" value={form.values.country} onChange={form.set("country")} error={form.errors.country} placeholder="Country" />
        <FormField label="Email" type="email" autoComplete="email" value={form.values.email} onChange={form.set("email")} error={form.errors.email} placeholder="Email" />
        <FormField label="Phone" type="tel" autoComplete="tel" value={form.values.phone} onChange={form.set("phone")} error={form.errors.phone} placeholder="Phone" />
      </div>

      <div className="h-px w-full bg-white/10" />

      <div className="flex flex-col gap-3">
        <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-zinc-400">Password</span>
        <div className="flex items-center gap-3">
          <span className="text-base tracking-widest text-zinc-300">
            {pwVisible ? "pass1234" : "••••••••"}
          </span>
          <button
            type="button"
            onClick={() => setPwVisible((v) => !v)}
            aria-label={pwVisible ? "Hide password" : "Show password"}
            className="text-zinc-500 transition-colors hover:text-zinc-300 max-md:-my-3 max-md:flex max-md:h-11 max-md:w-11 max-md:items-center max-md:justify-center"
          >
            {pwVisible ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        <button
          type="button"
          onClick={() => setChangingPw(true)}
          className="w-fit text-[15px] font-semibold text-[#5ac422] hover:underline max-md:min-h-11"
        >
          Change Password
        </button>
      </div>

      <div className="flex justify-end max-md:hidden">
        <SaveButton form={form} />
      </div>

      <AnimatePresence>
        {changingPw && <ChangePasswordDialog onClose={() => setChangingPw(false)} onSaved={onPasswordSaved} />}
      </AnimatePresence>
    </div>
  );
}

// ─── Section 2: Danger Zone ───────────────────────────────────────────────────

function EndPartnershipSection() {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-white/50">
        To end your store relationship with 3D-Fly, please contact our support team.
        We will guide you through the offboarding process.
      </p>
      <a
        href="mailto:support@3dfly.com?subject=End%20Store%20Partnership"
        className={`${actionButtonClass()} self-start`}
      >
        Contact Support →
      </a>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function SellerSettingsPage() {
  const [notice, showNotice] = useNotice();
  const form = useDashboardForm({
    initial: sellerSettings.get(),
    validate: (v) => ({
      storeName: checkRequired(v.storeName, "Store name"),
      email: checkEmail(v.email),
      phone: checkPhone(v.phone),
    }),
    onSave: sellerSettings.save,
  });

  return (
    <DashboardLayout role="seller">
      <DashboardPage header={<DashboardPageTitle className="md:uppercase">Settings</DashboardPageTitle>}>

        {/* Section 0 — Profile Header (no card) */}
        <ProfileHeader form={form} />

        {/* Section 1 — Store Details */}
        <DashboardCard title="STORE DETAILS" autoHeight withBackground={false}>
          <StoreDetailsSection form={form} onPasswordSaved={() => showNotice("Password changed")} />
        </DashboardCard>

        {/* Section 2 — End Partnership */}
        <DashboardCard title="END PARTNERSHIP" autoHeight withBackground={false}>
          <EndPartnershipSection />
        </DashboardCard>

      </DashboardPage>
      <FormActions form={form} notice={notice} />
    </DashboardLayout>
  );
}
