import { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import DashboardLayout from "../../../features/dashboard/DashboardLayout.js";
import DashboardCard from "../../../features/dashboard/components/DashboardCard.js";
import DashboardPage, { DashboardPageTitle } from "../../../features/dashboard/components/DashboardPage.js";
import DashboardTable from "../../../features/dashboard/components/DashboardTable.js";
import OrderStatusPill from "../../../features/dashboard/components/OrderStatusPill.js";
import StatusFilterChips, { parseStatusFilter } from "../../../features/dashboard/components/StatusFilterChips.js";
import ListEmpty from "../../../features/dashboard/components/ListEmpty.js";
import ListFade from "../../../features/dashboard/components/ListFade.js";
import { useOpenFromList } from "../../../features/dashboard/useOpenFromList.js";
import OrdersListMobile from "./OrdersListMobile.js";
import { getAdminOrders, adminOrderPath, formatDate } from "./adminOrders.js";
import EmptyLine from "../../../features/dashboard/components/EmptyLine.js";

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function OrdersPage() {
  const open = useOpenFromList();
  const [orders] = useState(getAdminOrders);
  const [search, setSearch]       = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const statusFilter = parseStatusFilter(searchParams.get("status"));

  const setStatus = (s) => {
    const next = new URLSearchParams(searchParams);
    if (s === "all") next.delete("status");
    else next.set("status", s);
    setSearchParams(next, { replace: true });
  };

  const openOrder = (order) => open(adminOrderPath(order.orderId));

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      const matchSearch =
        !q ||
        o.orderId.toLowerCase().includes(q) ||
        o.store.toLowerCase().includes(q) ||
        o.customer.toLowerCase().includes(q);
      const matchStatus = statusFilter === "all" || o.status === statusFilter;
      return matchSearch && matchStatus && o.status !== "delivered";
    });
  }, [orders, search, statusFilter]);

  const pastOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      const matchSearch =
        !q ||
        o.orderId.toLowerCase().includes(q) ||
        o.store.toLowerCase().includes(q) ||
        o.customer.toLowerCase().includes(q);
      return matchSearch && o.status === "delivered";
    });
  }, [orders, search]);

  return (
    <DashboardLayout role="admin">
      <DashboardPage
        header={
          <div className="flex items-center gap-3">
            <DashboardPageTitle>Orders</DashboardPageTitle>
            <span className="rounded-full bg-green-500/15 border border-green-500/30 px-2.5 py-0.5 text-[13px] font-bold text-green-500">
              {filtered.length}
            </span>
          </div>
        }
      >
        {/* Filters */}
        <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center">
          <StatusFilterChips value={statusFilter} onChange={setStatus} layoutId="admin-orders-active-pill" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order #, store, or customer…"
            className="w-full max-md:min-h-11 rounded-md border border-white/10 bg-[rgba(5,10,7,0.7)] px-4 py-2 text-sm text-white outline-none placeholder:text-zinc-400 transition-colors focus:border-green-500 md:min-w-[200px] md:flex-1 md:w-auto"
          />
        </div>

        {/* Table */}
        <DashboardCard title="All Orders" autoHeight bareOnMobile>
          <ListFade id={statusFilter}>
          {filtered.length === 0 ? (
            <ListEmpty items="orders" search={search} filter={statusFilter === "all" ? undefined : "status"} onClear={() => { setSearch(""); setStatus("all"); }} />
          ) : (
            <>
              <OrdersListMobile orders={filtered} onSelect={openOrder} className="md:hidden" />
              <div className="hidden md:block">
                <DashboardTable
                  variant="list"
                  gridTemplateColumns="0.8fr 1.4fr 1.4fr 1.2fr 1fr 0.8fr 32px"
                  columns={[
                    { key: "order", header: "Order" },
                    { key: "customer", header: "Customer" },
                    { key: "store", header: "Store" },
                    { key: "status", header: "Status" },
                    { key: "date", header: "Date" },
                    { key: "total", header: "Total" },
                    { key: "action", header: "" },
                  ]}
                  rows={filtered}
                  getRowKey={(order) => order.id}
                  onRowClick={openOrder}
                  renderCell={(order, key) => {
                    if (key === "order") {
                      return (
                        <span className="truncate text-[clamp(12px,1vw,14px)] font-semibold text-zinc-100">
                          #{order.orderId}
                        </span>
                      );
                    }
                    if (key === "customer" || key === "store") {
                      return (
                        <span className="truncate text-[clamp(12px,1vw,14px)] text-zinc-200">
                          {order[key]}
                        </span>
                      );
                    }
                    if (key === "status") return <OrderStatusPill status={order.status} />;
                    if (key === "date") {
                      return <span className="text-[11px] text-zinc-300">{formatDate(order.date)}</span>;
                    }
                    if (key === "total") {
                      return (
                        <span className="text-[clamp(12px,1vw,14px)] font-semibold text-green-500">
                          {order.total}
                        </span>
                      );
                    }
                    if (key === "action") {
                      return (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openOrder(order);
                          }}
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-green-500/10 hover:text-green-500"
                          title="View Details"
                          aria-label={`View Order ${order.id}`}
                        >
                          →
                        </button>
                      );
                    }
                    return null;
                  }}
                />
              </div>
            </>
          )}
          </ListFade>
        </DashboardCard>

        {/* Past Orders — everything marked DONE */}
        <DashboardCard title="Print History" autoHeight bareOnMobile>
          {pastOrders.length === 0 ? (
            <EmptyLine>No past orders yet.</EmptyLine>
          ) : (
            <>
              <OrdersListMobile
                orders={pastOrders}
                onSelect={openOrder}
                showStatus={false}
                className="md:hidden"
              />
              <div className="hidden md:block">
                <DashboardTable
                  variant="list"
                  gridTemplateColumns="0.8fr 1.6fr 1fr 0.8fr 32px"
                  columns={[
                    { key: "order", header: "Order" },
                    { key: "store", header: "Store" },
                    { key: "date", header: "Date" },
                    { key: "total", header: "Total" },
                    { key: "action", header: "" },
                  ]}
                  rows={pastOrders}
                  getRowKey={(order) => order.id}
                  onRowClick={openOrder}
                  renderCell={(order, key) => {
                    if (key === "order") {
                      return (
                        <span className="truncate text-[clamp(12px,1vw,14px)] font-semibold text-zinc-100">
                          #{order.orderId}
                        </span>
                      );
                    }
                    if (key === "store") {
                      return (
                        <span className="truncate text-[clamp(12px,1vw,14px)] text-zinc-200">
                          {order.store}
                        </span>
                      );
                    }
                    if (key === "date") {
                      return <span className="text-[11px] text-zinc-300">{formatDate(order.date)}</span>;
                    }
                    if (key === "total") {
                      return (
                        <span className="text-[clamp(12px,1vw,14px)] font-semibold text-green-500">
                          {order.total}
                        </span>
                      );
                    }
                    if (key === "action") {
                      return (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openOrder(order);
                          }}
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-green-500/10 hover:text-green-500"
                          title="View Details"
                          aria-label={`View Order ${order.id}`}
                        >
                          →
                        </button>
                      );
                    }
                    return null;
                  }}
                />
              </div>
            </>
          )}
        </DashboardCard>
      </DashboardPage>
    </DashboardLayout>
  );
}
