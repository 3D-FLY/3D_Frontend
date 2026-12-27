import { useEffect, useState, type ReactNode } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import DashboardLayout from "../../../features/dashboard/DashboardLayout.js";
import ActionBar from "../../../features/dashboard/components/ActionBar.js";
import ActionButton from "../../../features/dashboard/components/ActionButton.js";
import DashboardCard from "../../../features/dashboard/components/DashboardCard.js";
import DashboardPage from "../../../features/dashboard/components/DashboardPage.js";
import DetailHeader from "../../../features/dashboard/components/DetailHeader.js";
import DetailRow from "../../../features/dashboard/components/DetailRow.js";
import OrderProduct from "../../../features/dashboard/components/OrderProduct.js";
import OrderIssueBanner from "../../../features/dashboard/components/OrderIssueBanner.js";
import { getStatusConfig } from "../../../constants/orderStatusConfig.js";
import { mockOrders, openOrderDispute } from "../../../data/mockOrders.js";
import { mockProducts } from "../../../data/mockProducts.js";
import { mockSuppliers } from "../../../data/mockSuppliers.js";
import DisputeModal from "./DisputeModal.js";
import shopifyIcon     from "../../../assets/icons/shops/shopify-icon.svg?url";
import ebayIcon        from "../../../assets/icons/shops/ebay-icon.svg?url";
import woocommerceIcon from "../../../assets/icons/shops/woocommerce-icon.svg?url";
import wixIcon         from "../../../assets/icons/shops/wix-company-icon.svg?url";
import amazonIcon      from "../../../assets/icons/shops/amazon-icon.svg?url";
import etsyIcon        from "../../../assets/icons/shops/etsy-icon.svg?url";

// ─── Platform maps ────────────────────────────────────────────────────────────

const PLATFORM_ICONS: Record<string, string> = {
  shopify: shopifyIcon, ebay: ebayIcon, woocommerce: woocommerceIcon,
  wix: wixIcon, amazon: amazonIcon, etsy: etsyIcon,
};

const PLATFORM_LABELS: Record<string, string> = {
  shopify: "Shopify", ebay: "eBay", woocommerce: "WooCommerce",
  wix: "Wix", amazon: "Amazon", etsy: "Etsy",
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function OptionBadge({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <span
      className={[
        "rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide",
        active
          ? "border-green-500/40 bg-green-500/15 text-green-500"
          : "border-white/10 bg-white/[0.03] text-zinc-500",
      ].join(" ")}
    >
      {children}
    </span>
  );
}

function PlatformIcon({ platform }: { platform: string }) {
  const key = platform.toLowerCase();
  const icon = PLATFORM_ICONS[key];
  const label = PLATFORM_LABELS[key] ?? platform;
  if (icon) {
    return <img src={icon} alt={label} title={label} className="h-5 w-5 object-contain" />;
  }
  return (
    <span className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-zinc-400">
      {label}
    </span>
  );
}

// ─── Not-found state ──────────────────────────────────────────────────────────

function NotFound({ onBack }: { onBack: () => void }) {
  return (
    <DashboardLayout role="seller">
      <div className="flex flex-col items-center justify-center gap-4 py-24">
        <p className="text-sm text-zinc-400">Order not found.</p>
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 text-sm text-[#5ac422] hover:underline"
        >
          <ArrowLeft size={15} /> Back to Orders
        </button>
      </div>
    </DashboardLayout>
  );
}

function formatSupplierLocation({ city, country }: { city: string; country: string }): string {
  return `${city}, ${country}`;
}

function formatTimelineDate(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
}

function buildOrderDetail(id: string | undefined) {
  const rawOrder = mockOrders.find((o) => o.id.replace("#", "") === id);
  if (!rawOrder) return undefined;
  const product = mockProducts.find((p) => p.id === rawOrder.productId);
  if (!product) return undefined;
  const supplier = mockSuppliers.find((s) => s.id === rawOrder.supplierId);
  const subtotal = rawOrder.sellerPrice * rawOrder.quantity;

  return {
    id: rawOrder.id,
    product: {
      name: product.name,
      sku: product.sku,
      image: product.image,
      printSettings: product.printSettings,
    },
    customerSelection: {
      color: rawOrder.colorName,
      colorHex: rawOrder.color,
      quantity: rawOrder.quantity,
    },
    platforms: [rawOrder.platform],
    supplier: { city: supplier?.city ?? "Unknown", country: supplier?.country ?? "Unknown" },
    printTime: product.estimatedPrintTime,
    weight: product.estimatedWeight,
    date: rawOrder.createdAt,
    status: rawOrder.status,
    disputed: rawOrder.disputed ?? false,
    pricing: {
      unitPrice: rawOrder.sellerPrice,
      quantity: rawOrder.quantity,
      platformFeePercent: subtotal > 0 ? (rawOrder.platformFee / subtotal) * 100 : 0,
    },
    timeline: rawOrder.timeline.map((t) => ({
      step: t.step,
      date: t.date ? formatTimelineDate(t.date) : null,
      done: t.done,
      active: t.active,
    })),
  };
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function SellerOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const order = buildOrderDetail(id);
  const [disputeOpen, setDisputeOpen] = useState(false);
  const [notice, setNotice] = useState<{ text: string; onUndo: () => void } | null>(null);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 8000);
    return () => clearTimeout(timer);
  }, [notice]);

  if (!order) {
    return <NotFound onBack={() => navigate("/dashboard/seller/orders")} />;
  }

  const statusCfg = getStatusConfig(order.status);
  const ps = order.product.printSettings;
  const { unitPrice, quantity, platformFeePercent } = order.pricing;
  const subtotal = unitPrice * quantity;
  const fee      = subtotal * (platformFeePercent / 100);
  const total    = subtotal - fee;

  const canDispute = order.status === "issue" && !order.disputed;

  // The data changes in place; showing or closing the notice is what re-renders the page.
  const submitDispute = () => {
    const undo = openOrderDispute(order.id);
    setDisputeOpen(false);
    setNotice({
      text: "Dispute opened",
      onUndo: () => {
        undo();
        setNotice(null);
      },
    });
  };

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("en-US", {
      month: "long", day: "numeric", year: "numeric",
    });

  return (
    <DashboardLayout role="seller">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full"
      >
        <DashboardPage
          header={<DetailHeader title={`Order ${order.id}`} backTo="/dashboard/seller/orders" backLabel="Back to Orders" status={order.status} />}
        >
          {/* Below lg the two columns dissolve into one list, sorted by the order-* classes: product, money, shipping, the rest. */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

            {/* ─── LEFT COLUMN ─────────────────────────────────────────────── */}
            <div className="flex flex-col gap-6 max-lg:contents lg:col-span-2">

              {order.status === "issue" && (
                <OrderIssueBanner
                  className="max-lg:order-1"
                  title="Issue"
                  detail={order.disputed ? "You opened a dispute. Our team is looking into it." : "There is an issue with this order."}
                  action={canDispute && (
                    // Below md this is the fixed button of ActionBar
                    <ActionButton className="mt-3 max-md:hidden" onClick={() => setDisputeOpen(true)}>
                      Open Dispute
                    </ActionButton>
                  )}
                />
              )}

              {/* Section 1 — Product */}
              <DashboardCard index={0} title="Product" autoHeight withBackground={false} className="max-lg:order-2">
                <OrderProduct name={order.product.name} detail={order.product.sku} image={order.product.image}>
                  <DetailRow label="Color">
                    <span
                      className="inline-block h-3.5 w-3.5 rounded-full border border-white/40"
                      style={{ backgroundColor: order.customerSelection.colorHex }}
                    />
                    {order.customerSelection.color}
                  </DetailRow>
                  <DetailRow label="Quantity">×{order.customerSelection.quantity}</DetailRow>
                </OrderProduct>
              </DashboardCard>

              {/* Section 2 — Print Settings */}
              <DashboardCard index={1} title="Print Settings" autoHeight withBackground={false} className="max-lg:order-6">
                <div className="flex flex-col">
                  <DetailRow label="Tech">
                    {(["FDM", "SLS", "SLA"] as const).map((t) => (
                      <OptionBadge key={t} active={ps.tech === t}>{t}</OptionBadge>
                    ))}
                  </DetailRow>
                  <DetailRow label="Material">
                    {["PLA", "ABS", "PETG", "TPU", "ASA", "Resin"].map((m) => (
                      <OptionBadge key={m} active={ps.material === m}>{m}</OptionBadge>
                    ))}
                  </DetailRow>
                  <DetailRow label="Layer Height">
                    {ps.layerHeight} mm
                  </DetailRow>
                  <DetailRow label="Shells">
                    {ps.shells}
                  </DetailRow>
                  <DetailRow label="Infill">
                    {ps.infill}% — {ps.infillPattern}
                  </DetailRow>
                  <DetailRow label="Top Shell Layers">
                    {ps.topShellLayers}
                  </DetailRow>
                  <DetailRow label="Bottom Shell Layers">
                    {ps.bottomShellLayers}
                  </DetailRow>
                  <DetailRow label="Support">
                    <OptionBadge active={ps.support}>{ps.support ? "ON" : "OFF"}</OptionBadge>
                  </DetailRow>
                  <DetailRow label="Brim">
                    {ps.brim}
                  </DetailRow>
                  <DetailRow label="Brim Width">
                    {ps.brimWidth} mm
                  </DetailRow>
                  <DetailRow label="Seam">
                    {ps.seam}
                  </DetailRow>
                </div>
              </DashboardCard>

              {/* Section 3 — Timeline */}
              <DashboardCard index={2} title="Timeline" autoHeight withBackground={false} className="max-lg:order-4">
                <div className="flex flex-col">
                  {order.timeline.map((step, i) => {
                    const isLast = i === order.timeline.length - 1;
                    const dotClass = step.done
                      ? "bg-green-500"
                      : step.active
                        ? statusCfg.dot
                        : "bg-zinc-700";
                    const labelClass = step.active
                      ? "text-white font-semibold"
                      : step.done
                        ? "text-zinc-400"
                        : "text-zinc-600";
                    const dateLabel = step.date
                      ? step.date
                      : step.active
                        ? "In progress..."
                        : "—";
                    return (
                      <div key={step.step} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className={`mt-1 h-3 w-3 shrink-0 rounded-full ${dotClass}`} />
                          {!isLast && <div className="my-1 w-px flex-1 bg-white/10" />}
                        </div>
                        <div className="pb-4">
                          <p className={`text-[13px] ${labelClass}`}>{step.step}</p>
                          <p className="text-[11px] text-zinc-600">{dateLabel}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </DashboardCard>
            </div>

            {/* ─── RIGHT COLUMN ────────────────────────────────────────────── */}
            <div className="flex flex-col gap-6 max-lg:contents lg:col-span-1">

              {/* Section 4 — Summary */}
              <DashboardCard index={3} title="Summary" autoHeight withBackground={false} className="max-lg:order-7">
                <div className="flex flex-col">
                  <DetailRow label="Order #" className="max-lg:hidden">
                    <span className="font-mono text-[13px] text-zinc-200">{order.id}</span>
                  </DetailRow>
                  <DetailRow label="Date">
                    <span className="text-[13px] text-zinc-200">{formatDate(order.date)}</span>
                  </DetailRow>
                  <DetailRow label="Platform">
                    <div className="flex items-center gap-1.5">
                      {order.platforms.map((p) => (
                        <PlatformIcon key={p} platform={p} />
                      ))}
                    </div>
                  </DetailRow>
                  <DetailRow label="Supplier Location" className="max-lg:hidden">
                    <span className="text-[13px] text-zinc-200">
                      {formatSupplierLocation(order.supplier)}
                    </span>
                  </DetailRow>
                </div>
              </DashboardCard>

              {/* Section 5 — Pricing */}
              <DashboardCard index={4} title="Pricing" autoHeight withBackground={false} className="max-lg:order-3">
                <div className="flex flex-col">
                  {[
                    { label: "Unit Price",                         value: `$${unitPrice.toFixed(2)}`   },
                    { label: "Quantity",                           value: `×${quantity}`                },
                    { label: "Subtotal",                           value: `$${subtotal.toFixed(2)}`     },
                    { label: `Platform Fee (${Math.round(platformFeePercent)}%)`, value: `$${fee.toFixed(2)}`      },
                  ].map(({ label, value }) => (
                    <DetailRow key={label} label={label}>{value}</DetailRow>
                  ))}
                  <DetailRow label="Total">
                    <span className="text-lg font-bold text-green-500">${total.toFixed(2)}</span>
                  </DetailRow>
                </div>
              </DashboardCard>

              {/* Section 6 — Supplier */}
              <DashboardCard index={5} title="Supplier" autoHeight withBackground={false} className="max-lg:order-5">
                <div className="flex flex-col gap-4">
                  <p className="font-bold text-white">
                    {formatSupplierLocation(order.supplier)}
                  </p>
                  <div className="flex flex-col">
                    <DetailRow label="Print Time">
                      <span className="text-[13px] text-zinc-200">{order.printTime}</span>
                    </DetailRow>
                    <DetailRow label="Weight">
                      <span className="text-[13px] text-zinc-200">{order.weight}</span>
                    </DetailRow>
                  </div>
                </div>
              </DashboardCard>
            </div>
          </div>
        </DashboardPage>
      </motion.div>

      <ActionBar
        primary={canDispute ? { label: "Open Dispute", onClick: () => setDisputeOpen(true) } : undefined}
        notice={notice ?? undefined}
      />
      {disputeOpen && (
        <DisputeModal
          order={{ id: order.id, productName: order.product.name, status: order.status, total: subtotal }}
          onClose={() => setDisputeOpen(false)}
          onSubmit={submitDispute}
        />
      )}
    </DashboardLayout>
  );
}
