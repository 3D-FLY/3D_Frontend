import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Package } from "lucide-react";
import { isSameMonth, monthTrend, previousMonth } from "../../../features/dashboard/monthStats.js";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import DashboardLayout from "../../../features/dashboard/DashboardLayout.js";
import { roundMoney } from "../../../features/dashboard/money.js";
import DashboardCard from "../../../features/dashboard/components/DashboardCard.js";
import DashboardPage from "../../../features/dashboard/components/DashboardPage.js";
import DashboardTable from "../../../features/dashboard/components/DashboardTable.js";
import StatusBadge from "../../../features/dashboard/components/StatusBadge.js";
import ScrollableContent from "../../../features/dashboard/components/ScrollableContent.js";
import OrderStatusPill from "../../../features/dashboard/components/OrderStatusPill.js";
import AllClearLine from "../../../features/dashboard/components/AllClearLine.js";
import SummaryCard from "../../../features/dashboard/components/SummaryCard.js";
import StatusBadgeGrid from "../../../features/dashboard/components/StatusBadgeGrid.js";
import NotificationRowsMobile from "../../../features/dashboard/components/NotificationRowsMobile.js";
import NotificationListItem from "../../../features/dashboard/components/NotificationListItem.js";
import { getNotificationsByRole } from "../../../data/mockNotifications.js";
import { getStatusConfig, type OrderStatusKey as OrderStatus } from "../../../constants/orderStatusConfig.js";
import soldierXPTImg from "../../../assets/soldierxpt.png?url";
import { mockOrders } from "../../../data/mockOrders.js";
import { mockProducts } from "../../../data/mockProducts.js";
import { mockSuppliers } from "../../../data/mockSuppliers.js";
import { CURRENT_SELLER_ID } from "../../../data/currentUser.js";
import shopifyIcon     from "../../../assets/icons/shops/shopify-icon.svg?url";
import ebayIcon        from "../../../assets/icons/shops/ebay-icon.svg?url";
import woocommerceIcon from "../../../assets/icons/shops/woocommerce-icon.svg?url";
import wixIcon         from "../../../assets/icons/shops/wix-company-icon.svg?url";
import amazonIcon      from "../../../assets/icons/shops/amazon-icon.svg?url";
import etsyIcon        from "../../../assets/icons/shops/etsy-icon.svg?url";
import { useChartDraw } from "../../../features/dashboard/motion.js";
import ChartText from "../../../features/dashboard/components/ChartText.js";
import EmptyLine from "../../../features/dashboard/components/EmptyLine.js";
import { LOADING_VALUE_CLASS, useHomeLoading } from "../../../features/dashboard/pageLoading.js";

// ── Derived seller data ──────────────────────────────────────────────────────

const sellerOrders = mockOrders.filter((o) => o.sellerId === CURRENT_SELLER_ID);

const HOME_STATUSES = ["pending", "in_production", "shipped", "issue"] as const satisfies readonly OrderStatus[];

/** Counted on every render, so a status changed elsewhere shows up right away. */
const getStatusCounts = (): { status: OrderStatus; count: number }[] => HOME_STATUSES.map((status) => ({
  status,
  count: sellerOrders.filter((o) => o.status === status).length,
}));

const PLATFORM_DISPLAY_NAME: Record<string, string> = {
  shopify: "Shopify", ebay: "eBay", woocommerce: "WooCommerce", wix: "Wix", amazon: "Amazon", etsy: "Etsy",
};

const platformChartData = (() => {
  const counts = new Map<string, number>();
  for (const o of sellerOrders) {
    const label = PLATFORM_DISPLAY_NAME[o.platform] ?? o.platform;
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  return Array.from(counts.entries()).map(([name, orders]) => ({ name, orders }));
})();

const PLATFORM_COLORS: Record<string, string> = {
  Shopify:     "#5ac422",
  eBay:        "#3b82f6",
  WooCommerce: "#a855f7",
  Wix:         "#f97316",
  Amazon:      "#facc15",
};

const PLATFORM_ICONS: Record<string, string> = {
  Shopify:     shopifyIcon,
  eBay:        ebayIcon,
  WooCommerce: woocommerceIcon,
  Wix:         wixIcon,
};

// ── Production Orders table ──────────────────────────────────────────────────

interface ProductionOrderRow {
  id: string;
  product: { name: string; image: string };
  supplier: string;
  date: string;
  status: OrderStatus;
}

const getProductionOrders = (): ProductionOrderRow[] => sellerOrders
  .filter((o) => o.status === "accepted" || o.status === "in_production" || o.status === "ready")
  .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
  .map((o) => {
    const product = mockProducts.find((p) => p.id === o.productId);
    const supplier = mockSuppliers.find((s) => s.id === o.supplierId);
    return {
      id: o.id,
      product: { name: product?.name ?? "Unknown", image: product?.image ?? "" },
      supplier: supplier?.name ?? "Unknown",
      date: o.createdAt,
      status: o.status,
    };
  });

const PRODUCTION_TABLE_COLUMNS = [
  { key: "product",  header: "Product"   },
  { key: "id",       header: "Order #"   },
  { key: "date",     header: "Date"      },
  { key: "supplier", header: "Supplier"  },
  { key: "status",   header: "Status"    },
];

const PRODUCTION_TABLE_GRID = "2.2fr 0.9fr 1.1fr 1.3fr 1fr";

function ProductionProductCell({ product }: { product: { name: string; image: string } }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="flex min-w-0 items-center gap-4">
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-zinc-800">
        {imgError || !product.image ? (
          <div className="flex h-full w-full items-center justify-center">
            <Package size={24} className="text-zinc-600" />
          </div>
        ) : (
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover"
            onError={() => setImgError(true)}
          />
        )}
      </div>
      <span className="truncate text-[clamp(12px,1vw,14px)] font-medium text-white">
        {product.name}
      </span>
    </div>
  );
}

function formatProductionDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

// ── Best seller ───────────────────────────────────────────────────────────

const bestSeller = (() => {
  const byProduct = new Map<string, { count: number; revenue: number }>();
  for (const o of sellerOrders) {
    const entry = byProduct.get(o.productId) ?? { count: 0, revenue: 0 };
    entry.count += 1;
    entry.revenue += o.sellerPrice * o.quantity;
    byProduct.set(o.productId, entry);
  }
  let bestId: string | null = null;
  let best = { count: 0, revenue: 0 };
  for (const [id, stats] of byProduct) {
    if (stats.count > best.count) {
      bestId = id;
      best = stats;
    }
  }
  const product = bestId ? mockProducts.find((p) => p.id === bestId) : undefined;
  return { product, ...best };
})();

// ── Monthly stats ─────────────────────────────────────────────────────────

const now = new Date();
const lastMonthRef = previousMonth(now);

const ordersThisMonth = sellerOrders.filter((o) => isSameMonth(o.createdAt, now));
const ordersLastMonth = sellerOrders.filter((o) => isSameMonth(o.createdAt, lastMonthRef));
const revenueThisMonth = ordersThisMonth.reduce((s, o) => s + o.sellerPrice * o.quantity, 0);
const revenueLastMonth = ordersLastMonth.reduce((s, o) => s + o.sellerPrice * o.quantity, 0);

// ── Derived data ────────────────────────────────────────────────────────────

const dashboardCardSurface =
  "rounded-2xl border border-white/10 bg-[rgba(149,149,149,0.1)] backdrop-blur-[12px]";

function PlatformTick({ x, y, payload }: any) {
  const icon = PLATFORM_ICONS[payload?.value ?? ""];
  const cx = x ?? 0;
  const cy = y ?? 0;
  return (
    <g>
      {icon && <image href={icon} x={cx - 16} y={cy + 4} width={32} height={32} />}
      <text x={cx} y={cy + 54} textAnchor="middle" fill="#a1a1aa" fontSize={12}>
        {payload?.value}
      </text>
    </g>
  );
}

const MOBILE_PLATFORM_ICONS: Record<string, string> = { ...PLATFORM_ICONS, Amazon: amazonIcon, Etsy: etsyIcon };

/** Mobile version of the Top Platform chart: every platform keeps its icon, even at 320px. */
function PlatformBarsMobile() {
  const max = Math.max(...platformChartData.map((p) => p.orders), 1);
  return (
    <ul className="m-0 flex list-none items-end justify-between gap-2 p-0">
      {platformChartData.map((p) => (
        <li key={p.name} className="flex min-w-0 flex-1 flex-col items-center gap-2">
          <span className="text-[12px] font-semibold text-zinc-100">{p.orders}</span>
          <span
            aria-hidden
            className="w-full max-w-10 rounded-t-md"
            style={{ height: (p.orders / max) * 100, backgroundColor: PLATFORM_COLORS[p.name] ?? "#5ac422" }}
          />
          <img src={MOBILE_PLATFORM_ICONS[p.name]} alt={p.name} className="h-6 w-6 object-contain" />
        </li>
      ))}
    </ul>
  );
}

// ── Page ────────────────────────────────────────────────────────────────────

export default function MyStore() {
  const chartDraw = useChartDraw();
  const loading = useHomeLoading();
  const navigate = useNavigate();

  const sellerNotifications = useMemo(
    () => getNotificationsByRole("seller").filter((a) => a.status !== "resolved"),
    [],
  );

  return (
    <DashboardLayout role="seller">
      <DashboardPage title="Welcome, Raz" titleClassName="italic">

        {/* ── MOBILE: summary ───────────────────────────── */}
        <SummaryCard
          className="md:hidden"
          loading={loading}
          figures={[
            {
              label: "Orders This Month",
              value: ordersThisMonth.length,
              ...monthTrend(ordersThisMonth.length, ordersLastMonth.length),
              to: "/dashboard/seller/orders",
            },
            {
              label: "Revenues",
              value: roundMoney(revenueThisMonth),
              ...monthTrend(revenueThisMonth, revenueLastMonth),
              to: "/dashboard/seller/billing",
            },
          ]}
        />

        {/* ── 1. ANALYTICS ─────────────────────────────────────────────── */}
        <div
          className={`hidden md:flex items-stretch py-8 gap-0 ${dashboardCardSurface}`}
          style={{ minHeight: "160px" }}
        >
          {/* 1/3: Orders This Month */}
          <div className="flex flex-1 flex-col items-center justify-center gap-2">
            <span
              className="text-[11px] font-semibold uppercase tracking-[1.5px]"
              style={{ color: "rgba(255,255,255,0.55)" }}
            >
              Orders This Month
            </span>
            <span
              className={`text-[52px] font-bold leading-none text-white ${loading ? LOADING_VALUE_CLASS : ""}`}
              style={{ textShadow: "0 0 40px rgba(255, 255, 255, 0.15)" }}
            >
              {ordersThisMonth.length}
            </span>
            <span className={`text-[15px] font-semibold text-green ${loading ? "invisible" : ""}`}>
              {monthTrend(ordersThisMonth.length, ordersLastMonth.length).trend}
            </span>
          </div>

          <div className="mx-6 w-px self-stretch bg-white/10" />

          {/* 1/3: Revenues */}
          <div className="flex flex-1 flex-col items-center justify-center gap-2">
            <span
              className="text-[11px] font-semibold uppercase tracking-[1.5px]"
              style={{ color: "rgba(255,255,255,0.55)" }}
            >
              Revenues
            </span>
            <span
              className={`text-[52px] font-bold leading-none text-white ${loading ? LOADING_VALUE_CLASS : ""}`}
              style={{ textShadow: "0 0 40px rgba(255, 255, 255, 0.15)" }}
            >
              ${revenueThisMonth.toLocaleString()}
            </span>
            <span className={`text-[15px] font-semibold text-green ${loading ? "invisible" : ""}`}>
              {monthTrend(revenueThisMonth, revenueLastMonth).trend}
            </span>
          </div>

          <div className="mx-6 w-px self-stretch bg-white/10" />

          {/* 1/3: Best Seller */}
          <div className="flex flex-1 flex-col items-center justify-center gap-2">
            <span
              className="text-[11px] font-semibold uppercase tracking-[1.5px]"
              style={{ color: "rgba(255,255,255,0.55)" }}
            >
              Best Seller
            </span>
            {loading ? (
              <span aria-hidden className={`h-24 w-24 ${LOADING_VALUE_CLASS} rounded-full`} />
            ) : bestSeller.product ? (
              <>
            <img
              src={bestSeller.product?.image || soldierXPTImg}
              alt={bestSeller.product?.name ?? "Best Seller"}
              className="h-24 w-24 rounded-full object-cover"
            />
            <p className="font-staatliches text-[24px] uppercase leading-none text-white">
              {bestSeller.product?.name ?? "—"}
            </p>
            <span className="text-[15px] font-semibold text-green-500">
              {bestSeller.count} orders · ${bestSeller.revenue.toLocaleString()}
            </span>
              </>
            ) : (
              <EmptyLine>No orders yet.</EmptyLine>
            )}
          </div>
        </div>
  

        {/* ── 2. ORDER STATUS ──────────────────────────────────────────── */}
        <StatusBadgeGrid className="[--tile-min-h:240px]">
          {getStatusCounts().map(({ status, count }, i) => {
            const cfg = getStatusConfig(status);
            return (
              <StatusBadge
                key={status}
                loading={loading}
                count={count}
                label={cfg.label}
                accentColor={cfg.accentColor}
                onClick={() => navigate(`/dashboard/seller/orders?status=${status}`)}
              />
            );
          })}
        </StatusBadgeGrid>
        {!loading && sellerNotifications.length === 0 && !sellerOrders.some((o) => o.status === "pending" || o.status === "issue") && (
          <AllClearLine />
        )}

        {/* ── 3 + 4. NOTIFICATIONS + TOP PLATFORM (2-col) ────────────────────── */}
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">

          {/* NOTIFICATIONS */}
          <DashboardCard loading={loading} title="Notifications" autoHeight className="h-full lg:col-span-2" viewAllTo="/dashboard/seller/notifications">
            <div className="md:hidden">
              <NotificationRowsMobile role="seller" notifications={sellerNotifications} />
            </div>
            <div className="hidden min-h-0 w-full flex-1 flex-col overflow-hidden md:flex">
              <ScrollableContent scrollbarSide="left">
                {sellerNotifications.length === 0 && <EmptyLine>No open notifications.</EmptyLine>}
                {sellerNotifications.map((notification) => (
                  <NotificationListItem
                    key={notification.id}
                    orderId={notification.orderId}
                    title={notification.title}
                    description={notification.description}
                    status={notification.status}
                    onClick={() => navigate(`/dashboard/seller/notifications/${notification.id}`)}
                  />
                ))}
              </ScrollableContent>
            </div>
          </DashboardCard>

          {/* BEST SELLER — mobile only; on desktop it is part of the analytics card */}
          {(loading || !bestSeller.product) && (
            <DashboardCard title="Best Seller" autoHeight loading={loading} className="md:hidden">
              <EmptyLine>No orders yet.</EmptyLine>
            </DashboardCard>
          )}
          {!loading && bestSeller.product && (
          <button
            type="button"
            onClick={() => bestSeller.product && navigate(`/dashboard/seller/products/${bestSeller.product.id}`)}
            className={`flex w-full items-center gap-4 p-4 text-left md:hidden ${dashboardCardSurface}`}
          >
            <img
              src={bestSeller.product?.image || soldierXPTImg}
              alt=""
              className="h-[120px] w-[120px] shrink-0 rounded-full object-cover"
              onError={(e) => {
                if (!e.currentTarget.src.endsWith(soldierXPTImg)) e.currentTarget.src = soldierXPTImg;
              }}
            />
            <div className="flex min-w-0 flex-col gap-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-400">Best Seller</span>
              <span className="break-words font-staatliches text-[26px] uppercase leading-none text-white">
                {bestSeller.product?.name ?? "—"}
              </span>
              <span className="text-[13px] font-semibold text-green-500">
                {bestSeller.count} orders · ${bestSeller.revenue.toLocaleString()}
              </span>
            </div>
          </button>
          )}

          {/* TOP PLATFORM */}
          <DashboardCard loading={loading} title="Top Platform" fill className="h-full">
            {platformChartData.length === 0 ? (
              <EmptyLine>No orders yet.</EmptyLine>
            ) : (
            <>
            <div className="md:hidden">
              <PlatformBarsMobile />
            </div>
            <div className="hidden min-h-0 w-full flex-1 items-center justify-center md:flex">
              <ChartText
                text={`Orders by platform: ${platformChartData.map((p) => `${p.name} ${p.orders}`).join(", ")}`}
                className="h-[180px] w-full"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart accessibilityLayer={false} data={platformChartData} barSize={40} barCategoryGap="15%">
                    <Bar {...chartDraw} dataKey="orders" radius={[6, 6, 0, 0]} barSize={40}>
                      {platformChartData.map((entry) => (
                        <Cell key={entry.name} fill={PLATFORM_COLORS[entry.name] ?? "#5ac422"} />
                      ))}
                    </Bar>
                    <XAxis
                      dataKey="name"
                      tick={<PlatformTick />}
                      axisLine={false}
                      tickLine={false}
                      height={70}
                    />
                    <YAxis hide />
                    <Tooltip
                      contentStyle={{
                        background: "rgba(0,0,0,0.8)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: "8px",
                        color: "#fff",
                        fontSize: 12,
                      }}
                      cursor={{ fill: "rgba(255,255,255,0.04)" }}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </ChartText>
            </div>
            </>
            )}
          </DashboardCard>

        </div>

        {/* ── 5. ORDERS IN PRODUCTION ──────────────────────────────────── */}
        <DashboardCard loading={loading} title="Orders in Production" autoHeight className="max-md:hidden" viewAllTo="/dashboard/seller/orders">
          <DashboardTable
            variant="list"
            gridTemplateColumns={PRODUCTION_TABLE_GRID}
            columns={PRODUCTION_TABLE_COLUMNS}
            rows={getProductionOrders()}
            getRowKey={(o) => o.id}
            scrollable={false}
            hoverable
            emptyMessage="No orders currently in production."
            renderCell={(o, key) => {
              if (key === "product") {
                return <ProductionProductCell product={o.product} />;
              }
              if (key === "id") {
                return (
                  <span className="truncate text-[clamp(12px,1vw,14px)] text-white/50">
                    {o.id}
                  </span>
                );
              }
              if (key === "date") {
                return (
                  <span className="text-[11px] text-zinc-300">
                    {formatProductionDate(o.date)}
                  </span>
                );
              }
              if (key === "supplier") {
                return (
                  <span className="truncate text-[clamp(12px,1vw,14px)] text-white/50">
                    {o.supplier}
                  </span>
                );
              }
              if (key === "status") {
                return <OrderStatusPill status={o.status} />;
              }
              return null;
            }}
          />
        </DashboardCard>

      </DashboardPage>
    </DashboardLayout>
  );
}
