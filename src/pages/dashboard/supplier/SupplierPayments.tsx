import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building2 } from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import DashboardLayout from "../../../features/dashboard/DashboardLayout.js";
import PaymentStatusPill from "../../../features/dashboard/components/PaymentStatusPill.js";
import ActionButton from "../../../features/dashboard/components/ActionButton.js";
import DashboardCard from "../../../features/dashboard/components/DashboardCard.js";
import DashboardPage, { DashboardPageTitle } from "../../../features/dashboard/components/DashboardPage.js";
import OrderRows from "../../../features/dashboard/components/OrderRows.js";
import DashboardTable from "../../../features/dashboard/components/DashboardTable.js";
import StatusBadge from "../../../features/dashboard/components/StatusBadge.js";
import SummaryCard from "../../../features/dashboard/components/SummaryCard.js";
import { getSupplierEarningsByMonth, type SupplierPayment } from "./mockSupplier.js";
import { mockOrders } from "../../../data/mockOrders.js";
import { CURRENT_SUPPLIER_ID } from "../../../data/currentUser.js";
import { useChartDraw } from "../../../features/dashboard/motion.js";
import ChartText from "../../../features/dashboard/components/ChartText.js";
import { money } from "../../../features/dashboard/money.js";
import EmptyLine from "../../../features/dashboard/components/EmptyLine.js";

const supplierOrders = mockOrders.filter((o) => o.supplierId === CURRENT_SUPPLIER_ID);

const now = new Date();
const isSameMonth = (iso: string) => {
  const d = new Date(iso);
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
};

const totalEarned = supplierOrders
  .filter((o) => o.status === "delivered")
  .reduce((s, o) => s + o.supplierCost * o.quantity, 0);

const earnedThisMonth = supplierOrders
  .filter((o) => o.status === "delivered" && isSameMonth(o.createdAt))
  .reduce((s, o) => s + o.supplierCost * o.quantity, 0);

const pendingPayout = supplierOrders
  .filter((o) => o.status !== "delivered")
  .reduce((s, o) => s + o.supplierCost * o.quantity, 0);

const statCards = [
  { value: `$${totalEarned.toLocaleString()}`, label: "Total Earned", color: "#5ac422" },
  { value: `$${earnedThisMonth.toLocaleString()}`, label: "This Month", color: "#ffffff" },
  { value: `$${pendingPayout.toLocaleString()}`, label: "Pending Payout", color: "#fb923c" },
];

const mockSupplierPayments: SupplierPayment[] = [...supplierOrders]
  .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
  .map((o) => ({
    orderId: o.id,
    date: o.createdAt.slice(0, 10),
    amount: `$${(o.supplierCost * o.quantity).toFixed(2)}`,
    status: o.status === "delivered" ? "paid" : "pending",
  }));

const earningsByMonth = getSupplierEarningsByMonth(8);

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function SupplierPayments() {
  const chartDraw = useChartDraw();
  const [changingAccount, setChangingAccount] = useState(false);
  const navigate = useNavigate();

  return (
    <DashboardLayout role="supplier">
      <DashboardPage header={<DashboardPageTitle className="md:uppercase">Revenues</DashboardPageTitle>}>
        {/* ── Stat cards ────────────────────────────────────────────────── */}
        <SummaryCard className="md:hidden" figures={statCards.map(({ label, value }) => ({ label, value }))} />
        <div className="hidden min-h-[180px] w-full grid-cols-3 gap-6 md:grid">
          {statCards.map((card) => (
            <StatusBadge key={card.label} count={card.value} label={card.label} color={card.color} />
          ))}
        </div>

        {/* ── Revenue chart ─────────────────────────────────────────────── */}
        <DashboardCard title="EARNINGS OVER TIME" autoHeight>
          {/* Below md: shorter, and pulled into the space Recharts keeps left of the axis */}
          {earningsByMonth.every((m) => m.earnings === 0) ? (
            <EmptyLine>No revenues yet.</EmptyLine>
          ) : (
          <ChartText text={`Earnings by month: ${earningsByMonth.map((m) => `${m.month} ${money(m.earnings)}`).join(", ")}`} className="h-[180px] max-md:-ml-5 md:h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart accessibilityLayer={false} data={earningsByMonth} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="month" tick={{ fill: "#a1a1aa", fontSize: 12 }} axisLine={false} tickLine={false} />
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
                  return [`$${n.toLocaleString()}`, "Earnings"];
                }}
              />
              <Line {...chartDraw} type="monotone" dataKey="earnings" stroke="#5ac422" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
          </ChartText>
          )}
        </DashboardCard>

        {/* ── Payout method ─────────────────────────────────────────────── */}
        <DashboardCard title="PAYOUT METHOD" autoHeight withBackground={false}>
          <div className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.07] px-4 py-4 max-md:flex-col max-md:items-stretch max-md:border-0 max-md:bg-transparent max-md:p-0">
            <div className="flex items-center gap-4">
              <Building2 size={24} className="shrink-0 text-zinc-400" />
              <div className="flex flex-col gap-1">
                <span className="text-[14px] font-semibold text-white">
                  DE89 3704 0044 0532 0130 00
                </span>
                <div className="flex items-center gap-3 max-md:flex-col max-md:items-start max-md:gap-1.5">
                  <span className="text-[12px] text-zinc-300">IBAN · Commerzbank Berlin</span>
                  <span className="rounded-full border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                    SWIFT: COBADEFFXXX
                  </span>
                </div>
              </div>
            </div>
            <ActionButton
              onClick={() => {
                setChangingAccount(true);
                setTimeout(() => setChangingAccount(false), 2000);
              }} size="sm"
            >
              {changingAccount ? "Request Sent ✓" : "Change Account"}
            </ActionButton>
          </div>
        </DashboardCard>

        {/* ── Payment history ───────────────────────────────────────────── */}
        <DashboardCard title="PAYMENT HISTORY" autoHeight withBackground={false}>
          <OrderRows
            className="-mt-3 md:hidden"
            orders={mockSupplierPayments.map((p) => ({
              id: p.orderId,
              detail: formatDate(p.date),
              badge: <PaymentStatusPill status={p.status} />,
              amount: p.amount,
            }))}
            onSelect={(id) => navigate(`/dashboard/supplier/orders/${id.replace("#", "")}`)}
          />
          <div className="hidden md:block">
          <DashboardTable
            variant="data"
            scrollable
            maxHeight={280}
            emptyMessage="No orders yet."
            subtle
            columns={[
              { key: "orderId", header: "Order #" },
              { key: "date", header: "Date" },
              { key: "amount", header: "Amount" },
              { key: "action", header: "" },
            ]}
            rows={mockSupplierPayments}
            getRowKey={(p: SupplierPayment) => p.orderId}
            renderCell={(p: SupplierPayment, key: string) => {
              if (key === "orderId") return <span className="font-mono text-[12px] text-white/60">{p.orderId}</span>;
              if (key === "date") return formatDate(p.date);
              if (key === "amount") return <span className="font-semibold text-white">{p.amount}</span>;
              if (key === "status") return <PaymentStatusPill status={p.status} />;
              return null;
            }}
          />
          </div>
        </DashboardCard>
      </DashboardPage>
    </DashboardLayout>
  );
}
