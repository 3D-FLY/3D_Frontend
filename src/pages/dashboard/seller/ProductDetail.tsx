import { useState, type ReactNode } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Pencil } from "lucide-react";
import { motion } from "framer-motion";
import DashboardLayout from "../../../features/dashboard/DashboardLayout.js";
import DashboardCard from "../../../features/dashboard/components/DashboardCard.js";
import DashboardPage from "../../../features/dashboard/components/DashboardPage.js";
import ActionButton from "../../../features/dashboard/components/ActionButton.js";
import DetailHeader from "../../../features/dashboard/components/DetailHeader.js";
import DetailRow from "../../../features/dashboard/components/DetailRow.js";
import OrderProduct from "../../../features/dashboard/components/OrderProduct.js";
import OrderRows from "../../../features/dashboard/components/OrderRows.js";
import { EditProductModal } from "./Products.js";
import { getProducts, saveProducts, type Product, type ProductForm } from "./mockProducts.js";
import shopifyIcon     from "../../../assets/icons/shops/shopify-icon.svg?url";
import ebayIcon        from "../../../assets/icons/shops/ebay-icon.svg?url";
import woocommerceIcon from "../../../assets/icons/shops/woocommerce-icon.svg?url";
import wixIcon         from "../../../assets/icons/shops/wix-company-icon.svg?url";
import amazonIcon      from "../../../assets/icons/shops/amazon-icon.svg?url";
import etsyIcon        from "../../../assets/icons/shops/etsy-icon.svg?url";

// ─── Platform constants ───────────────────────────────────────────────────────

const PLATFORM_ICONS: Record<string, string> = {
  shopify: shopifyIcon, ebay: ebayIcon, woocommerce: woocommerceIcon,
  wix: wixIcon, amazon: amazonIcon, etsy: etsyIcon,
};

const PLATFORM_LABELS: Record<string, string> = {
  shopify: "Shopify", ebay: "eBay", woocommerce: "WooCommerce",
  wix: "Wix", amazon: "Amazon", etsy: "Etsy",
};

// ─── Color map ────────────────────────────────────────────────────────────────

const COLOR_CSS: Record<string, string> = {
  black: "#111827", white: "#f9fafb", gray: "#9ca3af", grey: "#9ca3af",
  red: "#ef4444",   blue: "#3b82f6",  yellow: "#eab308", green: "#22c55e",
  orange: "#f97316", silver: "#d1d5db", pink: "#ec4899", purple: "#a855f7",
  brown: "#b45309",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-GB", {
    day: "2-digit", month: "short", year: "numeric",
  });
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function ColorDot({ color }: { color: string }) {
  const css = COLOR_CSS[color.toLowerCase()];
  if (css) {
    return (
      <span
        title={color}
        className="inline-block h-5 w-5 rounded-full border border-white/20"
        style={{ backgroundColor: css }}
      />
    );
  }
  return (
    <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-medium text-zinc-300">
      {color}
    </span>
  );
}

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

// ─── Not-found state ──────────────────────────────────────────────────────────

function NotFound({ onBack }: { onBack: () => void }) {
  return (
    <DashboardLayout role="seller">
      <div className="flex flex-col items-center justify-center gap-4 py-24">
        <p className="text-sm text-zinc-400">Product not found.</p>
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 text-sm text-green-500 hover:underline"
        >
          <ArrowLeft size={15} /> Back to Products
        </button>
      </div>
    </DashboardLayout>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function SellerProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const found = getProducts().find((p) => p.id === id);
  const [product, setProduct] = useState<Product | undefined>(found);
  const [editOpen, setEditOpen]   = useState(false);

  if (!product) {
    return <NotFound onBack={() => navigate("/dashboard/seller/products")} />;
  }

  const ps = product.printSettings;
  const totalRevenue = product.recentOrders.reduce((s, o) => s + o.total, 0);
  const totalIssues  = product.recentOrders.filter((o) => o.status === "issue").length;

  const handleSave = (form: ProductForm) => {
    if (!product) return;
    const updated: Product = {
      ...product,
      name:   form.name,
      sku:    form.sku,
      cost:   parseFloat(form.cost)  || product.cost,
      price:  parseFloat(form.price) || product.price,
      stores: form.stores,
    };
    setProduct(updated);
    saveProducts(getProducts().map((p) => (p.id === updated.id ? updated : p)));
    setEditOpen(false);
  };

  return (
    <DashboardLayout role="seller">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full"
      >
        <DashboardPage
          header={
            <DetailHeader
              title={product.name}
              backTo="/dashboard/seller/products"
              backLabel="Back to Products"
              action={
                // Editing a product is desktop only
                <ActionButton size="sm" className="max-md:hidden" onClick={() => setEditOpen(true)}>
                  <Pencil size={14} /> Edit
                </ActionButton>
              }
            />
          }
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

            <div className="flex flex-col gap-6 max-lg:contents">
            {/* ── Section 1: Product ──────────────────────────────────────── */}
            <DashboardCard index={0} title="Product" autoHeight withBackground={false} className="max-lg:order-1">
              <OrderProduct name={product.name} detail={product.sku} image={product.image}>
                <DetailRow label="Price">
                  <span className="text-lg font-bold text-green-500">${product.price.toFixed(2)}</span>
                </DetailRow>
                <DetailRow label="Cost">${product.cost.toFixed(2)}</DetailRow>
                <DetailRow label="Connected Stores">
                  {product.stores.length === 0 && "None"}
                  {product.stores.map((s) => {
                    const icon = PLATFORM_ICONS[s.toLowerCase()];
                    const label = PLATFORM_LABELS[s.toLowerCase()] ?? s;
                    return icon ? (
                      <img key={s} src={icon} alt={label} title={label} className="h-5 w-5 object-contain" />
                    ) : (
                      <span key={s}>{label}</span>
                    );
                  })}
                </DetailRow>
                <DetailRow label="Colors">
                  {product.details.colors.map((c) => <ColorDot key={c} color={c} />)}
                </DetailRow>
                <DetailRow label="Print Time">{product.details.printTime}</DetailRow>
                <DetailRow label="Weight">{product.details.weight}</DetailRow>
              </OrderProduct>
            </DashboardCard>

            {/* ── Section 2: Print Settings (left) ────────────────────────── */}
            <DashboardCard index={1} title="Print Settings" autoHeight withBackground={false} className="max-lg:order-3">
              <div className="flex flex-col">

                <DetailRow label="Tech">
                  {["FDM", "SLS", "SLA"].map((t) => (
                    <OptionBadge key={t} active={ps.tech === t}>{t}</OptionBadge>
                  ))}
                </DetailRow>

                <DetailRow label="Material">
                  {["PLA", "ABS", "PETG", "TPU", "ASA"].map((m) => (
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

            </div>

            {/* ── Section 3: Order History (right) ────────────────────────── */}
            <div className="flex flex-col gap-6 max-lg:contents">
              <DashboardCard index={2} title="Order History" autoHeight withBackground={false} className="max-lg:order-2">
                <DetailRow label="Total Orders">{product.recentOrders.length}</DetailRow>
                <DetailRow label="Revenue">
                  <span className="font-semibold text-green-500">${totalRevenue.toFixed(2)}</span>
                </DetailRow>
                <DetailRow label="Issues">{totalIssues}</DetailRow>
                <OrderRows
                  className="mt-4 border-t border-white/10 pt-2"
                  orders={product.recentOrders.map((o) => ({
                    id: o.id,
                    detail: formatDate(o.date),
                    status: o.status,
                    amount: `$${o.total.toFixed(2)}`,
                  }))}
                  onSelect={(orderId) => navigate(`/dashboard/seller/orders/${orderId.replace("#", "")}`)}
                />
              </DashboardCard>
            </div>
          </div>
        </DashboardPage>
      </motion.div>

      {editOpen && (
        <EditProductModal
          product={product}
          onSave={handleSave}
          onClose={() => setEditOpen(false)}
        />
      )}
    </DashboardLayout>
  );
}
