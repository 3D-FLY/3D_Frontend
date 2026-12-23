import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import DashboardLayout from "../../../features/dashboard/DashboardLayout.js";
import DashboardCard from "../../../features/dashboard/components/DashboardCard.js";
import DashboardPage from "../../../features/dashboard/components/DashboardPage.js";
import DetailHeader from "../../../features/dashboard/components/DetailHeader.js";
import DetailRow from "../../../features/dashboard/components/DetailRow.js";
import OrderProduct from "../../../features/dashboard/components/OrderProduct.js";
import OrderIssueBanner from "../../../features/dashboard/components/OrderIssueBanner.js";
import {
  ISSUE_TYPE_LABEL,
  formatDateTime,
  getAdminOrderById,
} from "./adminOrders.js";

const ORDERS_PATH = "/dashboard/admin/orders";

function NotFound() {
  const navigate = useNavigate();
  return (
    <DashboardLayout role="admin">
      <div className="flex flex-col items-center justify-center gap-4 py-24">
        <p className="text-sm text-zinc-400">Order not found.</p>
        <button
          type="button"
          onClick={() => navigate(ORDERS_PATH)}
          className="flex items-center gap-2 text-sm text-green-500 hover:underline"
        >
          <ArrowLeft size={15} /> Back to Orders
        </button>
      </div>
    </DashboardLayout>
  );
}

export default function AdminOrderDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const order = getAdminOrderById(id);

  if (!order) return <NotFound />;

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
              />
            )}

            <DashboardCard index={0} title="Product" autoHeight withBackground={false} className="max-lg:order-2">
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

            <DashboardCard index={1} title="Shipping Address" autoHeight withBackground={false} className="max-lg:order-4">
              <p className="text-sm leading-relaxed text-zinc-200">{order.address}</p>
            </DashboardCard>
          </div>

          {/* ─── RIGHT COLUMN ────────────────────────────────────────── */}
          <div className="flex flex-col gap-6 max-lg:contents lg:col-span-1">
            <DashboardCard index={2} title="Customer" autoHeight withBackground={false} className="max-lg:order-7">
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

            <DashboardCard index={3} title="Supplier" autoHeight withBackground={false} className="max-lg:order-6">
              {order.supplier ? (
                <span className="text-sm font-semibold text-white">{order.supplier}</span>
              ) : (
                <span className="text-sm italic text-zinc-500">Not assigned yet</span>
              )}
            </DashboardCard>

            <DashboardCard index={4} title="Tracking" autoHeight withBackground={false} className="max-lg:order-5">
              {order.tracking ? (
                <span className="font-mono text-sm font-semibold text-green-500">{order.tracking}</span>
              ) : (
                <span className="text-sm italic text-zinc-500">No tracking yet</span>
              )}
            </DashboardCard>

            <DashboardCard index={5} title="Summary" autoHeight withBackground={false} className="max-lg:order-3">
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
    </DashboardLayout>
  );
}
