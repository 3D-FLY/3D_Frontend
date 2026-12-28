import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Eye, EyeOff, Trash2, Check, X } from "lucide-react";
import DashboardLayout from "../../../features/dashboard/DashboardLayout.js";
import ActionButton from "../../../features/dashboard/components/ActionButton.js";
import DashboardPage from "../../../features/dashboard/components/DashboardPage.js";
import DashboardCard from "../../../features/dashboard/components/DashboardCard.js";
import DashboardTable from "../../../features/dashboard/components/DashboardTable.js";
import ChangePasswordDialog from "../../../features/dashboard/components/ChangePasswordDialog.js";
import FormActions, { SaveButton } from "../../../features/dashboard/components/FormActions.js";
import FormField from "../../../features/dashboard/components/FormField.js";
import { checkEmail, checkPhone, checkRequired, useDashboardForm } from "../../../features/dashboard/useDashboardForm.js";
import { useNotice } from "../../../features/dashboard/useNotice.js";
import { adminNotificationToggles, adminSettings, adminUsers } from "../../../data/mockSettings.js";
import { useMotionPresets } from "../../../features/dashboard/motion.js";
import FailedLine from "../../../features/dashboard/components/FailedLine.js";

// ─── Shared: Initials circle ──────────────────────────────────────────────────

function initialsOf(name) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function InitialsAvatar({ name, size = 32 }) {
  return (
    <div
      style={{ width: size, height: size, minWidth: size, fontSize: size * 0.35 }}
      className="rounded-full bg-[#5ac422]/10 border border-[#5ac422]/30 flex items-center justify-center select-none font-bold text-[#5ac422] leading-none"
    >
      {initialsOf(name)}
    </div>
  );
}

// ─── Section 1: Profile Header (no card) ─────────────────────────────────────

function ProfileHeader({ form }) {
  const { photo } = form.values;
  const [hovering, setHovering] = useState(false);
  const fileRef = useRef(null);

  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => form.set("photo")(ev.target.result);
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex items-center gap-10 py-10 max-md:gap-4 max-md:py-2">

      {/* Avatar */}
      <div
        className="relative flex-shrink-0 w-32 h-32 max-md:h-20 max-md:w-20 rounded-full cursor-pointer"
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
        onClick={() => fileRef.current?.click()}
      >
        {photo ? (
          <img
            src={photo}
            alt="Profile"
            className="w-full h-full rounded-full object-cover"
          />
        ) : (
          <div className="w-full h-full rounded-full bg-[#5ac422]/10 border-2 border-[#5ac422]/40 flex items-center justify-center select-none">
            <span className="text-[#5ac422] font-bold text-4xl max-md:text-2xl">{initialsOf(form.saved.name)}</span>
          </div>
        )}
        <AnimatePresence>
          {hovering && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="absolute inset-0 rounded-full bg-black/60 flex items-center justify-center pointer-events-none"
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

      {/* User info */}
      <div className="flex flex-col gap-4 min-w-0 max-md:gap-2">
        <span className="text-white font-bold text-[36px] max-md:text-2xl leading-none break-words">{form.saved.name}</span>
        <span className="text-zinc-400 text-lg max-md:truncate max-md:text-sm">{form.saved.email}</span>
        <span className="rounded-full border border-[#5ac422]/30 bg-[#5ac422]/15 px-4 py-1.5 text-[13px] font-bold text-[#5ac422] w-fit">
          Super Admin
        </span>
      </div>
    </div>
  );
}

function ProfileSection({ form, onPasswordSaved }) {
  const [pwVisible, setPwVisible]     = useState(false);
  const [changingPw, setChangingPw]   = useState(false);

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormField label="Name" value={form.values.name} onChange={form.set("name")} error={form.errors.name} placeholder="Name" />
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
            className="text-zinc-400 transition-colors hover:text-zinc-200 max-md:-my-3 max-md:flex max-md:h-11 max-md:w-11 max-md:items-center max-md:justify-center"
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

// ─── Section 2: Admin Users ───────────────────────────────────────────────────

const ROLE_OPTIONS = [
  { value: "Admin", label: "Admin" },
  { value: "Super Admin", label: "Super Admin" },
];

function RoleBadge({ role }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-bold ${
        role === "Super Admin"
          ? "border border-[#5ac422]/30 bg-[#5ac422]/15 text-[#5ac422]"
          : "border border-white/10 bg-white/5 text-zinc-300"
      }`}
    >
      {role}
    </span>
  );
}

function RemoveAdminButton({ admin, onRemove, className = "" }) {
  const isFixed = admin.role === "Super Admin";
  return (
    <button
      type="button"
      onClick={onRemove}
      disabled={isFixed}
      aria-label={`Remove ${admin.name}`}
      title={isFixed ? "Cannot remove Super Admin" : "Remove"}
      className={`rounded-md p-1.5 text-zinc-400 transition-colors hover:bg-red-400/10 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-zinc-400 ${className}`}
    >
      <Trash2 size={15} />
    </button>
  );
}

function AdminUsersSection({ onInvited }) {
  const presets = useMotionPresets();
  const [admins, setAdmins]       = useState(adminUsers.get);
  const [inviteOpen, setInviteOpen] = useState(false);
  const invite = useDashboardForm({
    initial: { email: "", role: "Admin" },
    validate: (v) => ({ email: checkEmail(v.email) }),
    onSave: ({ email }) => {
      setInviteOpen(false);
      invite.setValues({ email: "", role: "Admin" });
      onInvited(email.trim());
    },
  });

  const removeAdmin = (id) => {
    const next = admins.filter((a) => a.id !== id);
    adminUsers.save(next);
    setAdmins(next);
  };

  return (
    <div className="flex flex-col gap-5">

      <ul className="-my-3 list-none divide-y divide-white/10 p-0 md:hidden">
        {admins.map((admin) => (
          <li key={admin.id} className="flex min-h-16 items-center gap-3 py-3">
            <InitialsAvatar name={admin.name} size={36} />
            <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
              <span className="max-w-full truncate text-[14px] font-semibold text-white">{admin.name}</span>
              <span className="max-w-full truncate text-[12px] text-zinc-400">{admin.email}</span>
              <RoleBadge role={admin.role} />
            </span>
            {admin.role !== "Super Admin" && (
              <RemoveAdminButton
                admin={admin}
                onRemove={() => removeAdmin(admin.id)}
                className="flex h-11 w-11 shrink-0 items-center justify-center"
              />
            )}
          </li>
        ))}
      </ul>
      <div className="hidden md:block">
      <DashboardTable
        variant="data"
        scrollable={false}
        subtle
        columns={[
          { key: "avatar", header: "", cellClassName: "pr-3" },
          { key: "name", header: "Name", cellClassName: "font-medium text-white whitespace-nowrap" },
          { key: "email", header: "Email", cellClassName: "text-zinc-400" },
          { key: "role", header: "Role" },
          { key: "actions", header: "Actions", cellClassName: "pr-0" },
        ]}
        rows={admins}
        getRowKey={(admin) => admin.id}
        renderCell={(admin, key) => {
          if (key === "avatar") {
            return <InitialsAvatar name={admin.name} size={32} />;
          }
          if (key === "name") {
            return admin.name;
          }
          if (key === "email") return admin.email;
          if (key === "role") return <RoleBadge role={admin.role} />;
          if (key === "actions") return <RemoveAdminButton admin={admin} onRemove={() => removeAdmin(admin.id)} />;
          return null;
        }}
      />
      </div>

      {/* Invite toggle */}
      <div>
        <ActionButton
          onClick={() => setInviteOpen((o) => !o)} size="sm"
        >
          {inviteOpen ? "Cancel" : "+ Invite Admin"}
        </ActionButton>
      </div>

      {/* Animated invite form */}
      <AnimatePresence initial={false}>
        {inviteOpen && (
          <motion.div {...presets.row}>
            <div ref={invite.rootRef} className="flex flex-wrap items-start gap-3 rounded-lg border border-white/10 bg-white/[0.02] p-4">
              <FormField
                className="w-full md:w-[240px]"
                label="Email"
                type="email"
                value={invite.values.email}
                onChange={invite.set("email")}
                error={invite.errors.email}
                placeholder="new.admin@example.com"
              />
              <FormField
                className="w-full md:w-[150px]"
                as="select"
                label="Role"
                value={invite.values.role}
                onChange={invite.set("role")}
                options={ROLE_OPTIONS}
              />
              <ActionButton variant="primary" className="max-md:w-full md:mt-[18px]" disabled={invite.saving} onClick={invite.submit}>
                {invite.saving ? "Sending…" : invite.failed ? "Try Again" : "Send"}
              </ActionButton>
              {invite.failed && (
                <div className="w-full">
                  <FailedLine>Couldn't send the invitation. Try again.</FailedLine>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Section 3: Notifications ─────────────────────────────────────────────────

const NOTIF_ITEMS = [
  { id: "new_order",         label: "New order received" },
  { id: "supplier_rejected", label: "Supplier rejected an order" },
  { id: "issue_opened",      label: "Issue opened on an order" },
  { id: "order_delayed",     label: "Order is delayed" },
  { id: "new_store",         label: "New store registered" },
];

function Toggle({ label, checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 max-md:after:absolute max-md:after:-inset-3.5 flex-shrink-0 cursor-pointer rounded-full border-2 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
        checked
          ? "border-[#5ac422] bg-[#5ac422]"
          : "border-white/10 bg-white/10"
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200 ${
          checked ? "translate-x-4" : "translate-x-0"
        }`}
      />
    </button>
  );
}

function NotificationsSection() {
  const [toggles, setToggles] = useState(adminNotificationToggles.get);

  return (
    <div className="flex flex-col divide-y divide-white/5">
      {NOTIF_ITEMS.map(({ id, label }) => (
        <div key={id} className="flex items-center justify-between py-3">
          <span className="text-sm text-white">{label}</span>
          <Toggle
            label={label}
            checked={toggles[id]}
            onChange={(v) => {
              const next = { ...toggles, [id]: v };
              adminNotificationToggles.save(next);
              setToggles(next);
            }}
          />
        </div>
      ))}
    </div>
  );
}

// ─── Section 4: Platform ──────────────────────────────────────────────────────

const asOptions = (values) => values.map((value) => ({ value, label: value }));
const CURRENCY_OPTIONS = asOptions(["USD", "EUR", "ILS"]);
const LANGUAGE_OPTIONS = asOptions(["English", "Hebrew"]);

function PlatformSection({ form }) {
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormField label="Platform Name" value={form.values.platformName} onChange={form.set("platformName")} error={form.errors.platformName} placeholder="Platform Name" />
        <FormField as="select" label="Default Currency" value={form.values.currency} onChange={form.set("currency")} options={CURRENCY_OPTIONS} />
        <FormField as="select" label="Language" value={form.values.language} onChange={form.set("language")} options={LANGUAGE_OPTIONS} />
      </div>
      <div className="flex justify-end max-md:hidden">
        <SaveButton form={form} />
      </div>
    </div>
  );
}

// ─── Section 5: Roles & Permissions ──────────────────────────────────────────

const PERMISSIONS = [
  "View Orders",
  "Edit Orders",
  "Manage Suppliers",
  "Manage Users",
  "Access Billing",
  "Change Settings",
];

const ROLES_PERMS = {
  "Super Admin": {
    "View Orders": true,
    "Edit Orders": true,
    "Manage Suppliers": true,
    "Manage Users": true,
    "Access Billing": true,
    "Change Settings": true,
  },
  Admin: {
    "View Orders": true,
    "Edit Orders": true,
    "Manage Suppliers": true,
    "Manage Users": false,
    "Access Billing": false,
    "Change Settings": false,
  },
};

function RolesPermissionsSection() {
  return (
    <>
    <div className="-my-4 divide-y divide-white/10 md:hidden">
      {Object.entries(ROLES_PERMS).map(([role, perms]) => (
        <div key={role} className="flex flex-col gap-2.5 py-4">
          <h3 className="m-0 text-[14px] font-semibold not-italic text-white">{role}</h3>
          <ul className="m-0 grid list-none grid-cols-1 gap-2 p-0">
            {PERMISSIONS.map((permission) => (
              <li key={permission} className="flex items-center justify-between gap-3 text-[13px] text-zinc-300">
                {permission}
                {perms[permission] ? (
                  <Check size={16} role="img" aria-label="Allowed" className="shrink-0 text-green-500" strokeWidth={2.5} />
                ) : (
                  <X size={16} role="img" aria-label="Not allowed" className="shrink-0 text-red-400" strokeWidth={2.5} />
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
    <div className="hidden md:block">
    <DashboardTable
      variant="data"
      scrollable={false}
      subtle
      hoverable={false}
      columns={[
        { key: "role", header: "Role", headerClassName: "w-36", cellClassName: "font-medium text-white" },
        ...PERMISSIONS.map((p) => ({
          key: p,
          header: p,
          align: "center",
          headerClassName: "px-2 text-center",
          cellClassName: "px-2 text-center",
        })),
      ]}
      rows={Object.entries(ROLES_PERMS).map(([role, perms]) => ({ role, perms }))}
      getRowKey={(row) => row.role}
      renderCell={(row, key) => {
        if (key === "role") {
          return row.role;
        }
        const allowed = row.perms[key];
        return allowed ? (
          <Check size={15} className="inline-block text-[#5ac422]" strokeWidth={2.5} />
        ) : (
          <X size={15} className="inline-block text-red-400" strokeWidth={2.5} />
        );
      }}
    />
    </div>
    </>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function SettingsPage() {
  const [notice, showNotice] = useNotice();
  // Profile and Platform are one form: either Save button saves both, like the single one on phones.
  const form = useDashboardForm({
    initial: adminSettings.get(),
    validate: (v) => ({
      name: checkRequired(v.name, "Name"),
      email: checkEmail(v.email),
      phone: checkPhone(v.phone),
      platformName: checkRequired(v.platformName, "Platform name"),
    }),
    onSave: adminSettings.save,
  });

  return (
    <DashboardLayout role="admin">
      <DashboardPage title="Settings">
        <div data-enter>
          <ProfileHeader form={form} />
        </div>

        <DashboardCard title="Profile" autoHeight>
          <ProfileSection form={form} onPasswordSaved={() => showNotice("Password changed")} />
        </DashboardCard>

        <DashboardCard title="Admin Users" autoHeight>
          <AdminUsersSection onInvited={(email) => showNotice(`Invitation sent to ${email}`)} />
        </DashboardCard>

        <DashboardCard title="Notifications" autoHeight>
          <NotificationsSection />
        </DashboardCard>

        <DashboardCard title="Platform" autoHeight>
          <PlatformSection form={form} />
        </DashboardCard>

        <DashboardCard title="Roles & Permissions" autoHeight>
          <RolesPermissionsSection />
        </DashboardCard>

      </DashboardPage>
      <FormActions form={form} notice={notice} />
    </DashboardLayout>
  );
}
