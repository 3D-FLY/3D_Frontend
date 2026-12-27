import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import DashboardLayout from "../../../features/dashboard/DashboardLayout.js";
import ActionButton from "../../../features/dashboard/components/ActionButton.js";
import DashboardCard from "../../../features/dashboard/components/DashboardCard.js";
import DashboardPage, { DashboardPageTitle } from "../../../features/dashboard/components/DashboardPage.js";
import Modal from "../../../features/dashboard/components/Modal.js";
import ActionBar from "../../../features/dashboard/components/ActionBar.js";
import { checkEmail, checkRequired, useDashboardForm } from "../../../features/dashboard/useDashboardForm.js";
import { useNotice } from "../../../features/dashboard/useNotice.js";
import { isDemoEmpty } from "../../../data/demoMode.js";
import Input from "../../../components/ui/Input.js";
import shopifyIcon     from "../../../assets/icons/shops/shopify-icon.svg?url";
import ebayIcon        from "../../../assets/icons/shops/ebay-icon.svg?url";
import woocommerceIcon from "../../../assets/icons/shops/woocommerce-icon.svg?url";
import wixIcon         from "../../../assets/icons/shops/wix-company-icon.svg?url";
import amazonIcon      from "../../../assets/icons/shops/amazon-icon.svg?url";
import EmptyLine from "../../../features/dashboard/components/EmptyLine.js";
import FailedLine from "../../../features/dashboard/components/FailedLine.js";

// ─── Types ────────────────────────────────────────────────────────────────────

type ConnectedStore = {
  platform: string;
  storeName: string;
  url: string;
  status: "connected" | "error";
};

type PlatformField = {
  label: string;
  key: string;
  placeholder: string;
};

// ─── Constants ────────────────────────────────────────────────────────────────

const PLATFORM_ICONS: Record<string, string> = {
  shopify:     shopifyIcon,
  ebay:        ebayIcon,
  woocommerce: woocommerceIcon,
  wix:         wixIcon,
  amazon:      amazonIcon,
};

const PLATFORM_LABELS: Record<string, string> = {
  shopify:     "Shopify",
  ebay:        "eBay",
  woocommerce: "WooCommerce",
  wix:         "Wix",
  amazon:      "Amazon",
};

const ALL_PLATFORMS = ["shopify", "woocommerce", "ebay", "wix", "amazon"];

/** Platforms not yet available — shown grayed out in the connect grid */
const COMING_SOON_PLATFORMS = new Set(["woocommerce", "ebay", "wix", "amazon"]);

const PLATFORM_FIELDS: Record<string, PlatformField[]> = {
  shopify: [
    { label: "Store URL",     key: "url",      placeholder: "yourstore.myshopify.com"       },
  ],
  woocommerce: [
    { label: "Store URL",     key: "url",      placeholder: "https://yourstore.com"          },
    { label: "API Key",       key: "apiKey",   placeholder: "ck_xxxxxxxxxxxxxxxxxxxxxxxx"    },
  ],
  ebay: [
    { label: "Account Email", key: "email",    placeholder: "seller@example.com"             },
  ],
  wix: [
    { label: "Store URL",     key: "url",      placeholder: "yoursite.wixsite.com/store"     },
  ],
  amazon: [
    { label: "Seller ID",     key: "sellerId", placeholder: "AMZN-XXXX-XXXX"                },
  ],
};

const PLATFORM_INSTRUCTIONS: Record<string, string> = {
  shopify:     "Enter your Shopify store URL to begin the connection.",
  woocommerce: "Find your API Key in WooCommerce → Settings → Advanced → REST API.",
  ebay:        "Enter the email associated with your eBay seller account.",
  wix:         "Enter your Wix site URL to begin the connection.",
  amazon:      "Enter your Amazon Seller Central Seller ID.",
};

// ─── Mock data ────────────────────────────────────────────────────────────────

const initialConnected: ConnectedStore[] = isDemoEmpty ? [] : [
  {
    platform:  "shopify",
    storeName: "Raz3DPrints",
    url:       "raz3dprints.myshopify.com",
    status:    "connected",
  },
];

// ─── Status badge ─────────────────────────────────────────────────────────────

function ConnectionStatus({ status }: { status: ConnectedStore["status"] }) {
  if (status === "connected") {
    return (
      <span className="flex items-center gap-1.5 rounded-full border border-green-400/30 bg-green-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-green-400">
        <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
        Connected
      </span>
    );
  }
  return (
    <span className="flex items-center gap-1.5 rounded-full border border-red-400/30 bg-red-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-red-300">
      <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
      Error
    </span>
  );
}

// ─── Connect dialog ───────────────────────────────────────────────────────────

function checkField(field: PlatformField, value: string): string | undefined {
  if (field.key === "email") return checkEmail(value);
  const missing = checkRequired(value, field.label);
  if (missing || field.key !== "url") return missing;
  return /^(https?:\/\/)?[^\s/]+\.[^\s/]{2,}(\/\S*)?$/.test(value.trim())
    ? undefined
    : `Enter the full address, like ${field.placeholder}`;
}

function ConnectDialog({
  platform,
  onClose,
  onConnect,
}: {
  platform: string;
  onClose: () => void;
  onConnect: (store: ConnectedStore) => void;
}) {
  const fields = PLATFORM_FIELDS[platform] ?? [];
  const label = PLATFORM_LABELS[platform] ?? platform;
  const form = useDashboardForm<Record<string, string>>({
    initial: {},
    validate: (v) => Object.fromEntries(fields.map((f) => [f.key, checkField(f, v[f.key] ?? "")])),
    onSave: (v) => {
      const main = v[fields[0]?.key ?? ""]?.trim() ?? "";
      onConnect({ platform, storeName: main || label, url: main, status: "connected" });
    },
  });

  return (
    <Modal label={`Connect ${label}`} onClose={onClose} size="md">
      <div className="flex items-center gap-3">
        <img src={PLATFORM_ICONS[platform]} alt="" className="h-8 w-8 object-contain" />
        <h2 className="text-base font-bold uppercase tracking-widest text-white">Connect {label}</h2>
      </div>

      <div ref={form.rootRef} className="contents">
        {fields.map((field) => (
          <Input
            key={field.key}
            label={field.label}
            value={form.values[field.key] ?? ""}
            onChange={(e) => form.set(field.key)(e.target.value)}
            placeholder={field.placeholder}
            error={form.errors[field.key] ?? ""}
            aria-invalid={Boolean(form.errors[field.key])}
            wrapperClassName="w-full"
          />
        ))}
      </div>

      <p className="text-[12px] leading-relaxed text-zinc-400">{PLATFORM_INSTRUCTIONS[platform]}</p>

      {form.failed && <FailedLine>{`Couldn't connect ${label}. Try again.`}</FailedLine>}
      <div className="flex gap-3 pt-1">
        <ActionButton onClick={onClose} className="flex-1">Cancel</ActionButton>
        <ActionButton onClick={form.submit} disabled={form.saving} variant="primary" className="flex-1">
          {form.saving ? "Connecting…" : form.failed ? "Try Again" : "Connect"}
        </ActionButton>
      </div>
    </Modal>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function IntegrationPage() {
  const [connected, setConnected]   = useState<ConnectedStore[]>(initialConnected);
  const [connecting, setConnecting] = useState<string | null>(null);
  const [notice, showNotice] = useNotice();

  const available = ALL_PLATFORMS.filter(
    (p) => !connected.some((c) => c.platform === p),
  );

  const handleConnect = (store: ConnectedStore) => {
    setConnected((prev) => [...prev, store]);
    setConnecting(null);
    showNotice(`${PLATFORM_LABELS[store.platform]} connected`);
  };

  const handleDisconnect = (store: ConnectedStore) => {
    if (window.confirm(`Disconnect ${PLATFORM_LABELS[store.platform]}?`)) {
      setConnected((prev) => prev.filter((c) => c !== store));
    }
  };

  return (
    <DashboardLayout role="seller">
      <DashboardPage header={<DashboardPageTitle className="md:uppercase">Integration</DashboardPageTitle>}>

        {/* ── Connected Stores ──────────────────────────────────────────── */}
        <DashboardCard
          title="MY CONNECTED STORES"
          autoHeight
          withBackground={false}
        >
          {connected.length === 0 ? (
            <EmptyLine>No stores connected yet.</EmptyLine>
          ) : (
            <div className="flex flex-col gap-2">
              {connected.map((store, i) => (
                <div key={`${store.platform}-${i}`}>
                  <div className="flex items-center gap-4 max-md:flex-wrap rounded-xl border border-white/10 bg-white/[0.07] px-4 py-4 transition-colors hover:border-white/20 hover:bg-white/[0.11]">
                    <img
                      src={PLATFORM_ICONS[store.platform]}
                      alt={PLATFORM_LABELS[store.platform]}
                      className="h-10 w-10 shrink-0 object-contain"
                    />
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="text-[14px] font-semibold text-white">
                        {PLATFORM_LABELS[store.platform]}
                      </span>
                      <span className="truncate text-[12px] text-zinc-300">
                        {store.storeName} · {store.url}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-3 max-md:w-full max-md:justify-between">
                      <ConnectionStatus status={store.status} />
                      <ActionButton
                        onClick={() => handleDisconnect(store)} variant="danger" size="sm" className="text-red-300!"
                      >
                        Disconnect
                      </ActionButton>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </DashboardCard>

        {/* ── Available Platforms ───────────────────────────────────────── */}
        <DashboardCard
          title="CONNECT A NEW STORE"
          autoHeight
          withBackground={false}
        >
          {available.length === 0 ? (
            <EmptyLine>All platforms are connected.</EmptyLine>
          ) : (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
              {available.map((platform) => {
                const comingSoon = COMING_SOON_PLATFORMS.has(platform);
                return (
                <div
                  key={platform}
                  className={[
                    "flex flex-col items-center gap-4 rounded-xl border border-white/10 p-6 max-md:px-2 max-md:py-4 transition-colors",
                    comingSoon
                      ? "cursor-not-allowed bg-white/[0.02]"
                      : "bg-white/[0.07] hover:border-white/20",
                  ].join(" ")}
                >
                  <img
                    src={PLATFORM_ICONS[platform]}
                    alt={PLATFORM_LABELS[platform]}
                    className={`h-12 w-12 object-contain ${comingSoon ? "opacity-45" : ""}`}
                  />
                  <span className={`text-base font-semibold ${comingSoon ? "text-zinc-300" : "text-white"}`}>
                    {PLATFORM_LABELS[platform]}
                  </span>
                  {comingSoon ? (
                    <span className="rounded-md border border-white/15 bg-white/[0.06] px-4 py-2 text-[11px] font-bold uppercase tracking-wide text-zinc-300">
                      Coming Soon
                    </span>
                  ) : (
                    <ActionButton
                      onClick={() => setConnecting(platform)} size="sm"
                    >
                      + Connect
                    </ActionButton>
                  )}
                </div>
                );
              })}
            </div>
          )}
        </DashboardCard>

      </DashboardPage>

      <AnimatePresence>
        {connecting && <ConnectDialog platform={connecting} onClose={() => setConnecting(null)} onConnect={handleConnect} />}
      </AnimatePresence>
      <ActionBar notice={notice} />
    </DashboardLayout>
  );
}
