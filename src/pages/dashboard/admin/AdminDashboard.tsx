import { useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../../features/dashboard/DashboardLayout.js";
import { roundMoney } from "../../../features/dashboard/money.js";
import DashboardCard from "../../../features/dashboard/components/DashboardCard.js";
import DashboardPage from "../../../features/dashboard/components/DashboardPage.js";
import StatusBadge from "../../../features/dashboard/components/StatusBadge.js";
import StatusBadgeGrid from "../../../features/dashboard/components/StatusBadgeGrid.js";
import SummaryCard from "../../../features/dashboard/components/SummaryCard.js";
import NotificationRowsMobile from "../../../features/dashboard/components/NotificationRowsMobile.js";
import { isSameMonth, pctChange, previousMonth } from "../../../features/dashboard/monthStats.js";
import type { OrderAttention } from "../../../features/dashboard/components/OrderAttentionList.js";
import OrderAttentionList from "../../../features/dashboard/components/OrderAttentionList.js";
import DashboardTable from "../../../features/dashboard/components/DashboardTable.js";
import OrderStatusPill from "../../../features/dashboard/components/OrderStatusPill.js";
import { ORDER_STATUS_CONFIG, type OrderStatusKey } from "../../../constants/orderStatusConfig.js";
import { getNotificationsByRole } from "../../../data/mockNotifications.js";
import { mockOrders } from "../../../data/mockOrders.js";
import { mockSellers } from "../../../data/mockSellers.js";

// Everything not resolved yet, seen or not: opening the Notifications page must not empty Home.
const openNotifications = getNotificationsByRole("admin").filter((n) => n.status !== "resolved");

const attentionOrders: OrderAttention[] = openNotifications
  .map((a) => ({
    id: a.id,
    orderId: a.orderId.replace("#", ""),
    reason: a.reason as OrderAttention["reason"],
    status: a.status,
    detail: a.description,
    timestamp: a.date,
  }));

const ordersPath = (status?: OrderStatusKey) =>
  `/dashboard/admin/orders${status ? `?status=${status}` : ""}`;

const getStatusCards = () => [
  { count: mockOrders.length, label: "Total Orders", accentColor: "green" as const, to: ordersPath() },
  { count: mockOrders.filter((o) => o.status === "pending").length, label: ORDER_STATUS_CONFIG.pending.label, accentColor: ORDER_STATUS_CONFIG.pending.accentColor, to: ordersPath("pending") },
  { count: mockOrders.filter((o) => o.status === "in_production").length, label: ORDER_STATUS_CONFIG.in_production.label, accentColor: ORDER_STATUS_CONFIG.in_production.accentColor, to: ordersPath("in_production") },
  { count: mockOrders.filter((o) => o.status === "issue").length, label: ORDER_STATUS_CONFIG.issue.label, accentColor: ORDER_STATUS_CONFIG.issue.accentColor, to: ordersPath("issue") },
];

// ── Mobile home: this month vs last month, and the four waiting statuses ─────

const MOBILE_TILE_STATUSES = ["pending", "in_production", "ready", "issue"] as const satisfies readonly OrderStatusKey[];

function monthStats(ref: Date) {
  const orders = mockOrders.filter((o) => isSameMonth(o.createdAt, ref));
  return { count: orders.length, fees: orders.reduce((sum, o) => sum + o.platformFee, 0) };
}

const now = new Date();
const thisMonth = monthStats(now);
const lastMonth = monthStats(previousMonth(now));

interface RecentOrder {
  id: string;
  orderId: string;
  store: string;
  status: OrderStatusKey;
  date: string;
}

const RECENT_ORDERS_COLUMNS = [
  { key: "order",  header: "Order"  },
  { key: "store",  header: "Store"  },
  { key: "status", header: "Status" },
  { key: "date",   header: "Date"   },
  { key: "arrow",  header: ""       },
];

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

const getRecentOrders = (): RecentOrder[] => [...mockOrders]
  .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
  .slice(0, 8)
  .map((o) => ({
    id: o.id,
    orderId: o.id.replace("#", ""),
    store: mockSellers.find((s) => s.id === o.sellerId)?.name ?? "Unknown",
    status: o.status,
    date: o.createdAt,
  }));

const searchInputClass =
  "w-full rounded-md border border-white/10 bg-[rgba(5,10,7,0.7)] px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-[#5ac422] transition-colors";

export default function AdminDashboard() {
  const [statusCards] = useState(getStatusCards);
  const [recentOrders] = useState(getRecentOrders);
  const navigate = useNavigate();

  return (
    <DashboardLayout role="admin">
      <DashboardPage title="Welcome, Raz">
        {/* Mobile: summary, status tiles, notifications. Search and Recent Orders live in the Orders page. */}
        <SummaryCard
          className="md:hidden"
          figures={[
            {
              label: "Orders This Month",
              value: thisMonth.count,
              trend: `${pctChange(thisMonth.count, lastMonth.count)} from last month`,
              trendUp: thisMonth.count > lastMonth.count,
              to: "/dashboard/admin/orders",
            },
            {
              label: "Commissions",
              value: roundMoney(thisMonth.fees),
              trend: `${pctChange(thisMonth.fees, lastMonth.fees)} from last month`,
              trendUp: thisMonth.fees > lastMonth.fees,
              to: "/dashboard/admin/payments",
            },
          ]}
        />
        <StatusBadgeGrid className="md:hidden">
          {MOBILE_TILE_STATUSES.map((status, i) => (
            <StatusBadge
              key={status}
              index={i}
              count={mockOrders.filter((o) => o.status === status).length}
              label={ORDER_STATUS_CONFIG[status].label}
              accentColor={ORDER_STATUS_CONFIG[status].accentColor}
              onClick={() => navigate(ordersPath(status))}
            />
          ))}
        </StatusBadgeGrid>
        <DashboardCard title="Notifications" autoHeight className="md:hidden" viewAllTo="/dashboard/admin/notifications">
          <NotificationRowsMobile role="admin" notifications={openNotifications} />
        </DashboardCard>

        <StatusBadgeGrid className="max-md:hidden">
          {statusCards.map((card, i) => (
            <StatusBadge
              key={card.label}
              index={i}
              count={card.count}
              label={card.label}
              accentColor={card.accentColor}
              onClick={() => navigate(card.to)}
            />
          ))}
        </StatusBadgeGrid>

        <div className="hidden items-stretch gap-6 md:grid lg:grid-cols-2">
          <DashboardCard index={0} title="Notifications" autoHeight className="h-full" viewAllTo="/dashboard/admin/notifications">
            <OrderAttentionList items={attentionOrders} />
          </DashboardCard>

          <div className="flex h-full min-h-0 flex-col gap-6">
            <DashboardCard index={1} title="Find an Order" autoHeight fill withBackground={false}>
              <input
                type="text"
                placeholder="Order # or customer name…"
                className={searchInputClass}
              />
            </DashboardCard>

            <DashboardCard index={2} title="Find a Supplier" autoHeight fill withBackground={false}>
              <input
                type="text"
                placeholder="Supplier name or city…"
                className={searchInputClass}
              />
            </DashboardCard>
          </div>
        </div>

        <div className="hidden md:block">
        <DashboardCard
          index={3}
          title="Recent Orders"
          autoHeight
          viewAllTo="/dashboard/admin/orders"
        >
          <DashboardTable
            variant="list"
            animateRows
            columns={RECENT_ORDERS_COLUMNS}
            gridTemplateColumns="1fr 1.5fr 1.2fr 1fr 24px"
            rows={recentOrders}
            cap={30}
            getRowKey={(o) => o.id}
            onRowClick={(o) => navigate(`/dashboard/admin/orders/${o.orderId}`)}
            renderCell={(o, key) => {
              switch (key) {
                case "order":  return <span className="truncate text-[clamp(12px,1vw,14px)] font-semibold text-zinc-100">#{o.orderId}</span>;
                case "store":  return <span className="truncate text-[clamp(12px,1vw,14px)] text-zinc-200">{o.store}</span>;
                case "status": return <OrderStatusPill status={o.status} />;
                case "date":   return <span className="text-[11px] text-zinc-300">{formatDate(o.date)}</span>;
                case "arrow":  return <span className="text-sm text-zinc-300">→</span>;
                default:       return null;
              }
            }}
          />
        </DashboardCard>
        </div>
      </DashboardPage>
    </DashboardLayout>
  );
}
