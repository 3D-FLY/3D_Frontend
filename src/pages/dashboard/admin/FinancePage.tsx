import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import DashboardLayout from "../../../features/dashboard/DashboardLayout.js";
import PaymentStatusPill from "../../../features/dashboard/components/PaymentStatusPill.js";
import { money, roundMoney } from "../../../features/dashboard/money.js";
import ActionBar from "../../../features/dashboard/components/ActionBar.js";
import ActionButton from "../../../features/dashboard/components/ActionButton.js";
import DashboardCard from "../../../features/dashboard/components/DashboardCard.js";
import DashboardPage from "../../../features/dashboard/components/DashboardPage.js";
import DashboardTable from "../../../features/dashboard/components/DashboardTable.js";
import OrderRows from "../../../features/dashboard/components/OrderRows.js";
import SummaryCard from "../../../features/dashboard/components/SummaryCard.js";
import StatusBadge from "../../../features/dashboard/components/StatusBadge.js";
import StatusBadgeGrid from "../../../features/dashboard/components/StatusBadgeGrid.js";
import { mockOrders } from "../../../data/mockOrders.js";
import { mockSellers } from "../../../data/mockSellers.js";
import { mockSuppliers } from "../../../data/mockSuppliers.js";
import type { OrderStatusKey } from "../../../constants/orderStatusConfig.js";
import { useChartDraw } from "../../../features/dashboard/motion.js";
import ChartText from "../../../features/dashboard/components/ChartText.js";
import EmptyLine from "../../../features/dashboard/components/EmptyLine.js";
import { useDashboardAction } from "../../../features/dashboard/useDashboardAction.js";

function monthKey(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth()).padStart(2, "0")}`;
}

function monthLabel(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short" });
}

const monthlyData = (() => {
  const byMonth = new Map<string, { month: string; revenue: number; commissions: number; payouts: number }>();
  for (const o of mockOrders) {
    const key = monthKey(o.createdAt);
    if (!byMonth.has(key)) {
      byMonth.set(key, { month: monthLabel(o.createdAt), revenue: 0, commissions: 0, payouts: 0 });
    }
    const entry = byMonth.get(key)!;
    entry.revenue += o.sellerPrice * o.quantity;
    entry.commissions += o.platformFee;
    entry.payouts += o.supplierCost * o.quantity;
  }
  return Array.from(byMonth.entries())
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([, v]) => v);
})();

interface Transaction {
  id: string;
  date: string;
  store: string;
  amount: number;
  status: "paid" | "pending" | "failed";
}

const TX_STATUS_MAP: Record<OrderStatusKey, Transaction["status"]> = {
  pending: "pending",
  accepted: "pending",
  in_production: "paid",
  ready: "paid",
  shipped: "paid",
  delivered: "paid",
  issue: "failed",
  cancelled: "failed",
};

const transactions: Transaction[] = [...mockOrders]
  .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
  .map((o) => ({
    id: o.id,
    date: o.createdAt.slice(0, 10),
    store: mockSellers.find((s) => s.id === o.sellerId)?.name ?? "Unknown",
    amount: o.sellerPrice * o.quantity,
    status: TX_STATUS_MAP[o.status],
  }));

interface Payout {
  id: string;
  supplier: string;
  completedOrders: number;
  amount: number;
  status: "paid" | "pending";
}

const initialPayouts: Payout[] = mockSuppliers
  .map((s) => {
    const supplierOrders = mockOrders.filter((o) => o.supplierId === s.id);
    const completedOrders = supplierOrders.filter(
      (o) => o.status === "delivered" || o.status === "shipped",
    ).length;
    const amount = supplierOrders.reduce((sum, o) => sum + o.supplierCost * o.quantity, 0);
    const hasPending = supplierOrders.some((o) => o.status === "pending" || o.status === "accepted" || o.status === "in_production");
    return {
      id: s.id,
      supplier: s.name,
      completedOrders,
      amount,
      status: hasPending ? ("pending" as const) : ("paid" as const),
    };
  })
  .filter((p) => p.amount > 0)
  // Payouts waiting for payment first; the order stays fixed after Mark Paid so rows don't jump.
  .sort((a, b) => Number(a.status === "paid") - Number(b.status === "paid"));

const totalRevenue = mockOrders.reduce((s, o) => s + o.sellerPrice * o.quantity, 0);
const totalCommissions = mockOrders.reduce((s, o) => s + o.platformFee, 0);
const totalPayouts = mockOrders.reduce((s, o) => s + o.supplierCost * o.quantity, 0);

const summaryFigures = [
  { label: "Revenue", value: roundMoney(totalRevenue) },
  { label: "Commissions", value: roundMoney(totalCommissions) },
  { label: "Payouts", value: roundMoney(totalPayouts) },
];

const statCards = [
  { label: "Total Revenue",     value: money(totalRevenue),     color: "#5ac422" },
  { label: "Commissions Collected", value: money(totalCommissions), color: "#22a8c4" },
  { label: "Supplier Payouts",  value: money(totalPayouts),     color: "#f87171" },
  { label: "Net Balance",       value: money(totalCommissions), color: "#a855f7" },
];

type Filter = "6M" | "1Y" | "All";

/** Months shown per filter, counted back from the latest month with data. */
const FILTER_MONTHS: Record<Filter, number> = { "6M": 6, "1Y": 12, All: Infinity };

function axisMoney(v: number): string {
  return v >= 1000 ? `$${+(v / 1000).toFixed(1)}k` : `$${v}`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export default function FinancePage() {
  const chartDraw = useChartDraw();
  const [activeFilter, setActiveFilter] = useState<Filter>("6M");
  const [payouts, setPayouts] = useState<Payout[]>(initialPayouts);

  const { run, isBusy, notice } = useDashboardAction();
  const navigate = useNavigate();

  const setPayoutStatus = (id: string, status: Payout["status"]) =>
    setPayouts((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));

  const markPaid = ({ id, supplier }: Payout) =>
    run({
      key: id,
      apply: () => {
        setPayoutStatus(id, "paid");
        return () => setPayoutStatus(id, "pending");
      },
      done: `${supplier} marked as paid`,
      failed: `Couldn't mark ${supplier} as paid. Try again.`,
    });

  const payoutAction = (p: Payout) =>
    p.status === "pending" ? (
      <ActionButton size="sm" aria-label={`Mark Paid, ${p.supplier}`} onClick={() => markPaid(p)}>
        Mark Paid
      </ActionButton>
    ) : (
      <PaymentStatusPill status="paid" />
    );

  return (
    <DashboardLayout role="admin">
      <DashboardPage title="Payments">
        {/* SECTION 1 — Stat Cards */}
        <SummaryCard className="md:hidden" figures={summaryFigures} />
        <StatusBadgeGrid className="max-md:hidden">
          {statCards.map((card, i) => (
            <StatusBadge key={card.label} count={card.value} label={card.label} color={card.color} />
          ))}
        </StatusBadgeGrid>

        {/* Below md: payouts to act on first, then the chart, then transactions */}
        <div className="flex flex-col gap-6">
        {/* SECTION 2 — Revenue Chart */}
        <DashboardCard
          title="Revenue Overview"
          autoHeight
          className="max-md:order-2"
          headerAction={
            <div className="flex gap-1">
              {(["6M", "1Y", "All"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={activeFilter === f}
                  onClick={() => setActiveFilter(f)}
                  className={`rounded-full max-md:min-h-11 max-md:min-w-11 px-3 py-1 text-[11px] font-bold uppercase tracking-wide transition-colors ${
                    activeFilter === f
                      ? "bg-green-500 text-black"
                      : "border border-white/10 text-zinc-400 hover:text-white"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          }
        >
          {/* Below md: shorter, and pulled into the space Recharts keeps left of the axis */}
          {monthlyData.length === 0 ? (
            <EmptyLine>No payments yet.</EmptyLine>
          ) : (
          <ChartText
            text={`By month: ${monthlyData
              .slice(-FILTER_MONTHS[activeFilter])
              .map((m) => `${m.month} revenue ${money(m.revenue)}, commissions ${money(m.commissions)}, payouts ${money(m.payouts)}`)
              .join("; ")}`}
            className="h-[180px] max-md:-ml-5 md:h-[260px]"
          >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart accessibilityLayer={false}
              data={monthlyData.slice(-FILTER_MONTHS[activeFilter])}
              margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(255,255,255,0.06)"
              />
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
                tickFormatter={axisMoney}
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
                  return [money(n), undefined];
                }}
              />
              <Legend wrapperStyle={{ color: "#a1a1aa", fontSize: 12 }} />
              <Line {...chartDraw}
                type="monotone"
                dataKey="revenue"
                name="Revenue"
                stroke="#5ac422"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
              <Line {...chartDraw}
                type="monotone"
                dataKey="commissions"
                name="Commissions"
                stroke="#22a8c4"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
              <Line {...chartDraw}
                type="monotone"
                dataKey="payouts"
                name="Payouts"
                stroke="#f87171"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
          </ChartText>
          )}
        </DashboardCard>

        {/* SECTION 3 — Two Columns */}
        <div className="grid grid-cols-1 gap-6 max-md:contents lg:grid-cols-2">
          {/* LEFT — Recent Transactions */}
          <DashboardCard title="Recent Transactions" autoHeight className="max-md:order-3">
            <OrderRows
              className="-mt-3 md:hidden"
              orders={transactions.map((tx) => ({
                id: tx.id,
                detail: `${tx.store} · ${formatDate(tx.date)}`,
                badge: <PaymentStatusPill status={tx.status} />,
                amount: money(tx.amount),
              }))}
              onSelect={(id) => navigate(`/dashboard/admin/orders/${id.replace("#", "")}`)}
            />
            <div className="hidden md:block">
            <DashboardTable
              variant="data"
              scrollable
              maxHeight={300}
              columns={[
                { key: "date", header: "Date" },
                { key: "store", header: "Store" },
                { key: "amount", header: "Amount" },
                { key: "status", header: "Status" },
              ]}
              rows={transactions}
              emptyMessage="No orders yet."
              getRowKey={(tx) => tx.id}
              renderCell={(tx, key) => {
                if (key === "date") return tx.date;
                if (key === "store") return tx.store;
                if (key === "amount") return money(tx.amount);
                if (key === "status") return <PaymentStatusPill status={tx.status} />;
                return null;
              }}
            />
            </div>
          </DashboardCard>

          {/* RIGHT — Supplier Payouts */}
          <DashboardCard title="Supplier Payouts" autoHeight className="max-md:order-1 md:max-lg:order-first">
            <ul className="-my-3 list-none divide-y divide-white/10 p-0 md:hidden">
              {payouts.length === 0 && (
                <li>
                  <EmptyLine>No payouts yet.</EmptyLine>
                </li>
              )}
              {payouts.map((p) => (
                <li key={p.id} className="flex min-h-16 items-center justify-between gap-3 py-2">
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="truncate text-[13px] font-semibold text-zinc-100">{p.supplier}</span>
                    <span className="text-[12px] text-zinc-400">
                      <span className="font-semibold text-zinc-100">{money(p.amount)}</span> · {p.completedOrders}{" "}
                      {p.completedOrders === 1 ? "order" : "orders"} done
                    </span>
                  </span>
                  <span className="shrink-0">{payoutAction(p)}</span>
                </li>
              ))}
            </ul>
            <div className="hidden md:block">
            <DashboardTable
              variant="data"
              scrollable
              maxHeight={300}
              columns={[
                { key: "supplier", header: "Supplier" },
                { key: "orders", header: "Orders" },
                { key: "amount", header: "Amount" },
                { key: "action", header: "Action" },
              ]}
              rows={payouts}
              emptyMessage="No payouts yet."
              getRowKey={(p) => p.id}
              renderCell={(p, key) => {
                if (key === "supplier") return p.supplier;
                if (key === "orders") return p.completedOrders;
                if (key === "amount") return money(p.amount);
                if (key === "action") return payoutAction(p);
                return null;
              }}
            />
            </div>
          </DashboardCard>
        </div>
        </div>
      </DashboardPage>
      <ActionBar notice={notice} />
    </DashboardLayout>
  );
}
