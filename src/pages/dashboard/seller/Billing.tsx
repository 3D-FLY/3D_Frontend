import { CreditCard, Download, Check } from "lucide-react";
import {
  LineChart, Line, BarChart, Bar, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import shopifyIcon     from "../../../assets/icons/shops/shopify-icon.svg?url";
import ebayIcon        from "../../../assets/icons/shops/ebay-icon.svg?url";
import woocommerceIcon from "../../../assets/icons/shops/woocommerce-icon.svg?url";
import wixIcon         from "../../../assets/icons/shops/wix-company-icon.svg?url";
import amazonIcon      from "../../../assets/icons/shops/amazon-icon.svg?url";
import etsyIcon        from "../../../assets/icons/shops/etsy-icon.svg?url";
import DashboardLayout from "../../../features/dashboard/DashboardLayout.js";
import PaymentStatusPill from "../../../features/dashboard/components/PaymentStatusPill.js";
import { money, roundMoney } from "../../../features/dashboard/money.js";
import ActionButton from "../../../features/dashboard/components/ActionButton.js";
import DashboardCard from "../../../features/dashboard/components/DashboardCard.js";
import DashboardPage, { DashboardPageTitle } from "../../../features/dashboard/components/DashboardPage.js";
import DashboardTable from "../../../features/dashboard/components/DashboardTable.js";
import StatusBadge from "../../../features/dashboard/components/StatusBadge.js";
import SummaryCard from "../../../features/dashboard/components/SummaryCard.js";
import { isDemoEmpty } from "../../../data/demoMode.js";
import { mockOrders } from "../../../data/mockOrders.js";
import { mockProducts } from "../../../data/mockProducts.js";
import { CURRENT_SELLER_ID } from "../../../data/currentUser.js";
import { useChartDraw } from "../../../features/dashboard/motion.js";
import ChartText from "../../../features/dashboard/components/ChartText.js";
import EmptyLine from "../../../features/dashboard/components/EmptyLine.js";

// ─── Derived data ─────────────────────────────────────────────────────────────

const sellerOrders = mockOrders.filter((o) => o.sellerId === CURRENT_SELLER_ID);

const CHART_PLATFORMS = [
  { key: "shopify",     name: "Shopify",     color: "#5ac422", icon: shopifyIcon     },
  { key: "ebay",        name: "eBay",        color: "#3b82f6", icon: ebayIcon        },
  { key: "woocommerce", name: "WooCommerce", color: "#a855f7", icon: woocommerceIcon },
  { key: "wix",         name: "Wix",         color: "#22a8c4", icon: wixIcon         },
  { key: "amazon",      name: "Amazon",      color: "#f97316", icon: amazonIcon      },
  { key: "etsy",        name: "Etsy",        color: "#f87171", icon: etsyIcon        },
];

function monthKey(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth()).padStart(2, "0")}`;
}

function monthLabel(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short" });
}

const revenueData = (() => {
  const byMonth = new Map<string, Record<string, string | number>>();
  for (const o of sellerOrders) {
    const key = monthKey(o.createdAt);
    if (!byMonth.has(key)) {
      const row: Record<string, string | number> = { month: monthLabel(o.createdAt) };
      for (const p of CHART_PLATFORMS) row[p.key] = 0;
      byMonth.set(key, row);
    }
    const row = byMonth.get(key)!;
    row[o.platform] = (Number(row[o.platform]) || 0) + o.sellerPrice * o.quantity;
  }
  return Array.from(byMonth.entries())
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([, row]) => row);
})();

/** The revenue chart as a sentence. Platforms with no sales that month are left out. */
const revenueText = `Revenue by month: ${revenueData
  .map((row) => {
    const sold = CHART_PLATFORMS.filter((p) => Number(row[p.key]) > 0);
    return `${row.month} ${sold.map((p) => `${p.name} ${money(Number(row[p.key]))}`).join(", ") || "none"}`;
  })
  .join("; ")}`;

const PRODUCT_CHART_COLORS = ["#5ac422", "#3b82f6", "#a855f7", "#f97316", "#22a8c4", "#f87171"];

const productOrdersData = (() => {
  const counts = new Map<string, number>();
  for (const o of sellerOrders) {
    counts.set(o.productId, (counts.get(o.productId) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([productId, orders], i) => ({
      name: mockProducts.find((p) => p.id === productId)?.name ?? "Unknown",
      orders,
      color: PRODUCT_CHART_COLORS[i % PRODUCT_CHART_COLORS.length] ?? "#5ac422",
    }))
    .sort((a, b) => b.orders - a.orders);
})();

type InvoiceStatus = "paid" | "pending";

interface Invoice {
  id: string;
  date: string;
  amount: string;
  status: InvoiceStatus;
}

/** One invoice on the 1st of each of the last five months, newest first. */
const mockInvoices: Invoice[] = (isDemoEmpty ? [] : ["$49.00", "$49.00", "$49.00", "$29.00", "$29.00"]).map((amount, i) => {
  const today = new Date();
  const first = new Date(Date.UTC(today.getFullYear(), today.getMonth() - i, 1));
  return { id: `INV-00${6 - i}`, date: first.toISOString().slice(0, 10), amount, status: "paid" };
});

const PLAN_FEATURES = [
  "Up to 500 orders/month",
  "All platform integrations",
  "Priority support",
];

// ─── Sub-components ───────────────────────────────────────────────────────────

const now = new Date();
const ordersThisMonth = sellerOrders.filter((o) => {
  const d = new Date(o.createdAt);
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
});
const paymentsThisMonth = ordersThisMonth.reduce((s, o) => s + o.sellerPrice * o.quantity, 0);
const profitsThisMonth = ordersThisMonth.reduce((s, o) => s + (o.sellerPrice - o.supplierCost) * o.quantity, 0);

const summaryFigures = [
  { label: "Orders", value: ordersThisMonth.length },
  { label: "Total Payments", value: roundMoney(paymentsThisMonth) },
  { label: "Profits", value: roundMoney(profitsThisMonth) },
];

const primaryStatCards = [
  { value: String(ordersThisMonth.length),         label: "Orders",         color: "#ffffff"  },
  { value: money(paymentsThisMonth), label: "Total Payments", color: "#5ac422"  },
  { value: money(profitsThisMonth),  label: "Profits",        color: "#22a8c4"  },
];

function ProductTick({ x, y, payload }: { x?: number; y?: number; payload?: { value: string } }) {
  return (
    <text
      x={x}
      y={(y ?? 0) + 16}
      textAnchor="middle"
      fill="#a1a1aa"
      fontSize={11}
    >
      {payload?.value}
    </text>
  );
}

/** Mobile version of the Orders by Product chart: every product keeps its name, even at 320px. */
function ProductBarsMobile() {
  const max = Math.max(...productOrdersData.map((p) => p.orders), 1);
  return (
    <ul className="m-0 flex list-none flex-col gap-3 p-0 md:hidden">
      {productOrdersData.map((p) => (
        <li key={p.name} className="flex flex-col gap-1.5">
          <span className="flex justify-between gap-3 text-[13px]">
            <span className="truncate text-zinc-200">{p.name}</span>
            <span className="font-semibold text-zinc-100">{p.orders}</span>
          </span>
          <span
            aria-hidden
            className="h-2 rounded-full"
            style={{ width: `${(p.orders / max) * 100}%`, backgroundColor: p.color }}
          />
        </li>
      ))}
    </ul>
  );
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function BillingPage() {
  const chartDraw = useChartDraw();
  return (
    <DashboardLayout role="seller">
      <DashboardPage header={<DashboardPageTitle className="md:uppercase">Billing</DashboardPageTitle>}>

        {/* ── Section 1a — Primary stats ──────────────────────────────── */}
        <SummaryCard className="md:hidden" figures={summaryFigures} />
        <div className="hidden min-h-[180px] w-full grid-cols-3 gap-6 md:grid">
          {primaryStatCards.map((card) => (
            <StatusBadge key={card.label} count={card.value} label={card.label} color={card.color} />
          ))}
        </div>

        {/* ── Section 2 — Revenue Chart ────────────────────────────────── */}
        <DashboardCard title="REVENUE BY PLATFORM" autoHeight>
          {/* Below md: shorter, and pulled into the space Recharts keeps left of the axis */}
          {revenueData.length === 0 ? (
            <EmptyLine>No revenues yet.</EmptyLine>
          ) : (
          <>
          <ChartText text={revenueText} className="h-[180px] max-md:-ml-5 md:h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart accessibilityLayer={false}
              data={revenueData}
              margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis
                dataKey="month"
                tick={{ fill: "#a1a1aa", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "#a1a1aa", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => `$${v}`}
              />
              <Tooltip
                contentStyle={{
                  background: "#0d1a10",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "8px",
                }}
                labelStyle={{ color: "white", fontSize: 12, fontWeight: 600 }}
                formatter={(value) => {
                  const n = typeof value === "number" ? value : Number(value ?? 0);
                  return [`$${n.toLocaleString()}`, undefined];
                }}
              />
              {CHART_PLATFORMS.map((p) => (
                <Line {...chartDraw} key={p.key} type="monotone" dataKey={p.key} name={p.name}
                  stroke={p.color} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
              ))}
            </LineChart>
          </ResponsiveContainer>
          </ChartText>

          {/* Custom legend with platform icons */}
          <div className="mt-4 flex flex-wrap items-end justify-center gap-5 max-md:grid max-md:grid-cols-2 max-md:gap-x-4 max-md:gap-y-3">
            {CHART_PLATFORMS.map((p) => (
              <div key={p.key} className="flex flex-col items-center gap-1.5 max-md:flex-row max-md:gap-2">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: p.color }} />
                <img src={p.icon} alt={p.name} className="h-5 w-5 object-contain" />
                <span className="text-[11px] text-zinc-400 max-md:text-[12px]">{p.name}</span>
              </div>
            ))}
          </div>
          </>
          )}
        </DashboardCard>

        {/* ── Section 2b — Product Orders Chart ──────────────────────────── */}
        <DashboardCard title="ORDERS BY PRODUCT" autoHeight>
          {productOrdersData.length === 0 ? (
            <EmptyLine>No orders yet.</EmptyLine>
          ) : (
          <>
          <ProductBarsMobile />
          <ChartText
            text={`Orders by product: ${productOrdersData.map((p) => `${p.name} ${p.orders}`).join(", ")}`}
            className="hidden md:block"
          >
          <ResponsiveContainer width="100%" height={220}>
            <BarChart accessibilityLayer={false}
              data={productOrdersData}
              barSize={36}
              barCategoryGap="20%"
              margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis
                dataKey="name"
                tick={<ProductTick />}
                axisLine={false}
                tickLine={false}
                height={32}
              />
              <YAxis
                tick={{ fill: "#a1a1aa", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: "#0d1a10",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "8px",
                }}
                labelStyle={{ color: "white", fontSize: 12, fontWeight: 600 }}
                formatter={(value) => [`${value} orders`, undefined]}
                cursor={{ fill: "rgba(255,255,255,0.04)" }}
              />
              <Bar {...chartDraw} dataKey="orders" radius={[6, 6, 0, 0]}>
                {productOrdersData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          </ChartText>
          </>
          )}
        </DashboardCard>

        {/* ── Section 3 + 4 — Plan + Payment Method (side by side) ─────── */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

          <DashboardCard title="MY PLAN" autoHeight withBackground={false}>
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-1">
                <span className="text-2xl font-bold uppercase tracking-wide text-green-500">
                  Pro Plan
                </span>
                <span className="text-base font-semibold text-white">$0 / month</span>
              </div>
              <ul className="flex flex-col gap-2.5">
                {PLAN_FEATURES.map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <Check size={14} className="shrink-0 text-green-500" strokeWidth={2.5} />
                    <span className="text-sm text-white/70">{f}</span>
                  </li>
                ))}
              </ul>
              <div>
                <ActionButton
                >
                  Upgrade to Enterprise
                </ActionButton>
              </div>
            </div>
          </DashboardCard>

          <DashboardCard title="PAYMENT METHOD" autoHeight withBackground={false}>
            <div className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.07] px-4 py-4 max-md:flex-col max-md:items-stretch max-md:border-0 max-md:bg-transparent max-md:p-0">
              <div className="flex items-center gap-4">
                <CreditCard size={24} className="shrink-0 text-zinc-400" />
                <div className="flex flex-col gap-0.5">
                  <span className="text-[14px] font-semibold tracking-widest text-white">
                    •••• •••• •••• 4242
                  </span>
                  <span className="text-[12px] text-zinc-300">Visa · Expires 12/26</span>
                </div>
              </div>
              <ActionButton size="sm"
              >
                Change Card
              </ActionButton>
            </div>
          </DashboardCard>
        </div>

        {/* ── Section 5 — Invoice History ──────────────────────────────── */}
        <DashboardCard title="INVOICES" autoHeight withBackground={false}>
          <ul className="-my-3 list-none divide-y divide-white/10 p-0 md:hidden">
            {mockInvoices.length === 0 && (
              <li>
                <EmptyLine>No invoices yet.</EmptyLine>
              </li>
            )}
            {mockInvoices.map((inv) => (
              <li key={inv.id} className="flex items-center gap-3 py-3">
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-[13px] font-semibold text-zinc-100">{inv.id}</span>
                  <span className="text-[12px] text-zinc-400">{formatDate(inv.date)}</span>
                </div>
                <PaymentStatusPill status={inv.status} />
                <span className="text-[13px] font-semibold text-white">{inv.amount}</span>
                <button
                  type="button"
                  aria-label={`Download ${inv.id}`}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-zinc-400 transition-colors hover:text-white"
                >
                  <Download size={18} />
                </button>
              </li>
            ))}
          </ul>
          <div className="hidden md:block">
          <DashboardTable
            variant="data"
            scrollable
            maxHeight={280}
            subtle
            columns={[
              { key: "id",       header: "Invoice"  },
              { key: "date",     header: "Date"     },
              { key: "amount",   header: "Amount"   },
              { key: "status",   header: "Status"   },
              { key: "download", header: "Download" },
            ]}
            rows={mockInvoices}
            emptyMessage="No invoices yet."
            getRowKey={(inv: Invoice) => inv.id}
            renderCell={(inv: Invoice, key: string) => {
              if (key === "id")     return <span className="font-mono text-[12px] text-white/60">{inv.id}</span>;
              if (key === "date")   return inv.date;
              if (key === "amount") return <span className="font-semibold text-white">{inv.amount}</span>;
              if (key === "status") return <PaymentStatusPill status={inv.status} />;
              if (key === "download") {
                return (
                  <button
                    type="button"
                    className="flex items-center gap-1.5 rounded-md border border-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/50 transition-colors hover:border-white/30 hover:text-white"
                  >
                    <Download size={12} />
                    Download
                  </button>
                );
              }
              return null;
            }}
          />
          </div>
        </DashboardCard>

      </DashboardPage>
    </DashboardLayout>
  );
}
