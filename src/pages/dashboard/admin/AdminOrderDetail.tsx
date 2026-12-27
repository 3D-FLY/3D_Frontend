import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import DashboardLayout from "../../../features/dashboard/DashboardLayout.js";
import DashboardCard from "../../../features/dashboard/components/DashboardCard.js";
import DashboardPage from "../../../features/dashboard/components/DashboardPage.js";
import ActionBar from "../../../features/dashboard/components/ActionBar.js";
import ActionButton from "../../../features/dashboard/components/ActionButton.js";
import ActionSheet from "../../../features/dashboard/components/ActionSheet.js";
import DetailHeader from "../../../features/dashboard/components/DetailHeader.js";
import DetailRow from "../../../features/dashboard/components/DetailRow.js";
import OrderProduct from "../../../features/dashboard/components/OrderProduct.js";
import OrderIssueBanner from "../../../features/dashboard/components/OrderIssueBanner.js";
import { getSupplierGroups, reassignOrder } from "../../../features/dashboard/assignSupplier.js";
import { mockOrders } from "../../../data/mockOrders.js";
import {
  ISSUE_TYPE_LABEL,
  formatDateTime,
  getAdminOrderById,
} from "./adminOrders.js";
import NotFound from "../../../features/dashboard/components/NotFound.js";
import { useDashboardAction } from "../../../features/dashboard/useDashboardAction.js";

const ORDERS_PATH = "/dashboard/admin/orders";

export default function AdminOrderDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const order = getAdminOrderById(id);
  const rawOrder = mockOrders.find((o) => o.id === `#${id}`);
  const [assignOpen, setAssignOpen] = useState(false);
  // The data changes in place; every step of an action re-renders the page.
  const { run, isBusy, notice } = useDashboardAction();

  if (!order || !rawOrder) return <NotFound role="admin" item="Order" backTo={ORDERS_PATH} backLabel="Back to Orders" />;

  // The next step exists only when the supplier gave the order back.
  const canAssign = rawOrder.status === "issue" && Boolean(rawOrder.supplierIssue);

  const busy = isBusy(rawOrder.id);

  const assignTo = (supplierId: string, name: string) =>
    run({
      key: rawOrder.id,
      apply: () => reassignOrder(rawOrder, supplierId),
      done: `Sent to ${name}`,
      failed: `Couldn't send ${rawOrder.id} to ${name}. Try again.`,
    });

  return (
    <DashboardLayout role="admin">
      <DashboardPage
        header={<DetailHeader title={`Order #${order.orderId}`} backTo={ORDERS_PATH} backLabel="Back to Orders" status={order.status} />}
      >
        {/* Below lg the two columns dissolve into one list, sorted by the order-* classes: product, money, shipping, the rest. */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* ─── LEFT COLUMN ─────────────────────────────────────────── */}
          <div className="flex flex-col gap-6 max-lg:contents lg:col-span-2">
            {order.issue && (
              <OrderIssueBanner
                className="max-lg:order-1"
                title={ISSUE_TYPE_LABEL[order.issue.type] ?? "Issue"}
                detail={order.issue.detail}
                action={canAssign && (
                  // Below md this is the fixed button of ActionBar
                  <ActionButton variant="primary" className="mt-3 self-start max-md:hidden" disabled={busy} onClick={() => setAssignOpen(true)}>
                    Assign to New Supplier
                  </ActionButton>
                )}
              />
            )}

            <DashboardCard title="Product" autoHeight withBackground={false} className="max-lg:order-2">
              <div className="flex flex-col gap-6">
                {order.items.map((item, i) => (
                  <OrderProduct key={i} name={item.name} detail={item.material} image={item.image}>
                    <DetailRow label="Color">
                      <span
                        className="inline-block h-3.5 w-3.5 rounded-full border border-white/40"
                        style={{ backgroundColor: item.colorHex }}
                      />
                      {item.color}
                    </DetailRow>
                    <DetailRow label="Quantity">×{item.qty}</DetailRow>
                    <DetailRow label="Unit Price">{item.unitPrice}</DetailRow>
                  </OrderProduct>
                ))}
              </div>
            </DashboardCard>

            <DashboardCard title="Shipping Address" autoHeight withBackground={false} className="max-lg:order-4">
              <p className="text-sm leading-relaxed text-zinc-200">{order.address}</p>
            </DashboardCard>
          </div>

          {/* ─── RIGHT COLUMN ────────────────────────────────────────── */}
          <div className="flex flex-col gap-6 max-lg:contents lg:col-span-1">
            <DashboardCard title="Customer" autoHeight withBackground={false} className="max-lg:order-7">
              <div className="flex flex-col">
                <DetailRow label="Name">
                  <span className="truncate text-[13px] font-semibold text-white">{order.customer}</span>
                </DetailRow>
                <DetailRow label="Email">
                  <span className="truncate text-[13px] text-zinc-200">{order.email}</span>
                </DetailRow>
                <DetailRow label="Phone">
                  <span className="truncate text-[13px] text-zinc-200">{order.phone}</span>
                </DetailRow>
              </div>
            </DashboardCard>

            <DashboardCard title="Supplier" autoHeight withBackground={false} className="max-lg:order-6">
              {order.supplier ? (
                <span className="text-sm font-semibold text-white">{order.supplier}</span>
              ) : (
                <span className="text-sm italic text-zinc-400">Not assigned yet</span>
              )}
            </DashboardCard>

            <DashboardCard title="Tracking" autoHeight withBackground={false} className="max-lg:order-5">
              {order.tracking ? (
                <span className="font-mono text-sm font-semibold text-green-500">{order.tracking}</span>
              ) : (
                <span className="text-sm italic text-zinc-400">No tracking yet</span>
              )}
            </DashboardCard>

            <DashboardCard title="Summary" autoHeight withBackground={false} className="max-lg:order-3">
              <div className="flex flex-col">
                <DetailRow label="Store">
                  <span className="truncate text-[13px] text-zinc-200">{order.store}</span>
                </DetailRow>
                <DetailRow label="Placed">
                  <span className="text-[13px] text-zinc-200">{formatDateTime(order.date)}</span>
                </DetailRow>
                <DetailRow label="Total">
                  <span className="text-[14px] font-bold text-green-500">{order.total}</span>
                </DetailRow>
              </div>
            </DashboardCard>
          </div>
        </div>
      </DashboardPage>
      <ActionBar
        primary={canAssign ? { label: "Assign to New Supplier", onClick: () => setAssignOpen(true), disabled: busy } : undefined}
        notice={notice}
      />
      <ActionSheet
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        label="Assign to New Supplier"
        groups={getSupplierGroups(rawOrder, assignTo)}
      />
    </DashboardLayout>
  );
}
