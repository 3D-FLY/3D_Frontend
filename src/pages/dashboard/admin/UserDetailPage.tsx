import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Pencil } from "lucide-react";
import DashboardLayout from "../../../features/dashboard/DashboardLayout.js";
import DashboardCard from "../../../features/dashboard/components/DashboardCard.js";
import DashboardPage from "../../../features/dashboard/components/DashboardPage.js";
import ActionButton from "../../../features/dashboard/components/ActionButton.js";
import ActiveBadge from "../../../features/dashboard/components/ActiveBadge.js";
import DetailHeader from "../../../features/dashboard/components/DetailHeader.js";
import DetailRow from "../../../features/dashboard/components/DetailRow.js";
import OrderRows from "../../../features/dashboard/components/OrderRows.js";
import type { OrderStatusKey } from "../../../constants/orderStatusConfig.js";
import { mockProducts } from "../../../data/mockProducts.js";
import { mockOrders } from "../../../data/mockOrders.js";
import { getAdminStoreById } from "./adminStores.js";

const LIST_PATH = "/dashboard/admin/users";

function computeAvgDeliveryDays(orders: { status: OrderStatusKey; timeline: { step: string; date: string | null }[] }[]): number {
  const delivered = orders.filter((o) => o.status === "delivered");
  if (delivered.length === 0) return 0;
  const totalDays = delivered.reduce((sum, o) => {
    const placed = o.timeline.find((t) => t.step === "Order Placed")?.date;
    const deliveredDate = o.timeline.find((t) => t.step === "DONE")?.date;
    if (!placed || !deliveredDate) return sum;
    return sum + (new Date(deliveredDate).getTime() - new Date(placed).getTime()) / 86400000;
  }, 0);
  return +(totalDays / delivered.length).toFixed(1);
}

function getStoreStats(sellerId: string) {
  const orders = mockOrders.filter((o) => o.sellerId === sellerId);
  const totalOrders = orders.length;
  const revenue = orders.reduce((s, o) => s + o.sellerPrice * o.quantity, 0);
  const issues = orders.filter((o) => o.status === "issue").length;
  const delivered = orders.filter((o) => o.status === "delivered").length;
  return {
    totalOrders,
    revenue,
    issues,
    completionRate: totalOrders ? Math.round((delivered / totalOrders) * 100) : 0,
    avgDeliveryDays: computeAvgDeliveryDays(orders),
    rating: 4.5,
  };
}

export default function UserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const store = getAdminStoreById(id);

  if (!store) {
    return (
      <DashboardLayout role="admin">
        <div className="flex flex-col items-center justify-center gap-4 py-24">
          <p className="text-sm text-zinc-400">Store not found.</p>
          <button
            type="button"
            onClick={() => navigate(LIST_PATH)}
            className="flex items-center gap-2 text-sm text-green-500 hover:underline"
          >
            <ArrowLeft size={15} /> Back to Stores
          </button>
        </div>
      </DashboardLayout>
    );
  }

  const products = mockProducts.filter((p) => p.sellerId === store.id);
  const orders = mockOrders.filter((o) => o.sellerId === store.id);
  const stats = getStoreStats(store.id);

  return (
    <DashboardLayout role="admin">
      <DashboardPage
        header={
          <DetailHeader
            title={store.name}
            backTo={LIST_PATH}
            backLabel="Back to Stores"
            badge={<ActiveBadge active={store.active} color="#5ac422" />}
            action={
              <ActionButton
                size="sm"
                onClick={() => navigate(`${LIST_PATH}/${store.id}/edit`, { state: { from: `${LIST_PATH}/${store.id}` } })}
              >
                <Pencil size={14} /> <span className="max-md:sr-only">Edit</span>
              </ActionButton>
            }
          />
        }
      >
        {/* Below lg the columns dissolve into one list, sorted by the order-* classes */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="flex flex-col gap-6 max-lg:contents">
            <DashboardCard index={0} title="Store Info" autoHeight withBackground={false} className="max-lg:order-1">
              <DetailRow label="City">{store.city}</DetailRow>
              <DetailRow label="Email">{store.email}</DetailRow>
              <DetailRow label="Phone">{store.phone}</DetailRow>
              <DetailRow label="Joined">{store.joinedAt}</DetailRow>
              <DetailRow label="Plan"><span className="capitalize">{store.plan}</span></DetailRow>
            </DashboardCard>

            <DashboardCard index={1} title="Products" autoHeight withBackground={false} className="max-lg:order-3">
              {products.length === 0 ? (
                <p className="text-sm text-zinc-400">No products yet.</p>
              ) : (
                products.map((p) => (
                  <div key={p.id} className="flex items-center gap-4 border-b border-white/5 py-2.5 text-[13px] last:border-0">
                    <span className="min-w-0 flex-1 truncate font-semibold text-zinc-100">{p.name}</span>
                    <span className={p.isActive ? "text-green-400" : "text-yellow-400"}>
                      {p.isActive ? "Published" : "Draft"}
                    </span>
                    <span className="w-16 text-right font-semibold text-zinc-100">${p.sellerPrice.toFixed(2)}</span>
                  </div>
                ))
              )}
            </DashboardCard>

            <DashboardCard index={2} title="Performance" autoHeight withBackground={false} className="max-lg:order-4">
              <DetailRow label="Completion Rate">{stats.completionRate}%</DetailRow>
              <DetailRow label="Avg Delivery">{stats.avgDeliveryDays} days</DetailRow>
              <DetailRow label="Customer Rating">{stats.rating} / 5</DetailRow>
            </DashboardCard>
          </div>

          <div className="flex flex-col gap-6 max-lg:contents">
            <DashboardCard index={3} title="Orders Summary" autoHeight withBackground={false} className="max-lg:order-2">
              <DetailRow label="Total Orders">{stats.totalOrders}</DetailRow>
              <DetailRow label="Revenue">
                <span className="font-semibold text-green-500">${stats.revenue.toLocaleString()}</span>
              </DetailRow>
              <DetailRow label="Open Issues">{stats.issues}</DetailRow>
              <OrderRows
                className="mt-4 border-t border-white/10 pt-2"
                orders={orders.map((o) => ({
                  id: o.id,
                  detail: products.find((p) => p.id === o.productId)?.name ?? "Unknown",
                  status: o.status,
                  amount: `$${(o.sellerPrice * o.quantity).toFixed(2)}`,
                }))}
                onSelect={(orderId) => navigate(`/dashboard/admin/orders/${orderId.replace("#", "")}`)}
              />
            </DashboardCard>
          </div>
        </div>
      </DashboardPage>
    </DashboardLayout>
  );
}
