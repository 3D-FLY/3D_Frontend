import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Pencil } from "lucide-react";
import DashboardLayout from "../../../features/dashboard/DashboardLayout.js";
import DashboardCard from "../../../features/dashboard/components/DashboardCard.js";
import DashboardPage from "../../../features/dashboard/components/DashboardPage.js";
import ActiveBadge from "../../../features/dashboard/components/ActiveBadge.js";
import ActionButton from "../../../features/dashboard/components/ActionButton.js";
import DetailHeader from "../../../features/dashboard/components/DetailHeader.js";
import DetailRow from "../../../features/dashboard/components/DetailRow.js";
import OrderRows from "../../../features/dashboard/components/OrderRows.js";
import { getAdminSupplierById } from "./adminSuppliers.js";
import { mockSuppliers } from "../../../data/mockSuppliers.js";
import { mockOrders } from "../../../data/mockOrders.js";
import { mockSellers } from "../../../data/mockSellers.js";

// ─── Mock data ────────────────────────────────────────────────────────────────
function getSupplierOrders(supplierId) {
  return mockOrders
    .filter((o) => o.supplierId === supplierId)
    .map((o) => ({
      id: o.id,
      store: mockSellers.find((s) => s.id === o.sellerId)?.name ?? "Unknown",
      status: o.status,
      total: o.sellerPrice * o.quantity,
    }));
}

function computeAvgDeliveryDays(orders) {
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

function getSupplierStats(supplierId) {
  const supplier = mockSuppliers.find((s) => s.id === supplierId);
  const orders = mockOrders.filter((o) => o.supplierId === supplierId);
  const delivered = orders.filter((o) => o.status === "delivered").length;
  return {
    totalOrders: orders.length,
    completionRate: orders.length ? Math.round((delivered / orders.length) * 100) : 0,
    avgDeliveryDays: computeAvgDeliveryDays(orders),
    rating: supplier?.rating ?? 0,
  };
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function SupplierDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const supplier = getAdminSupplierById(id);

  if (!supplier) {
    return (
      <DashboardLayout role="admin">
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <p className="text-zinc-400 text-sm">Supplier not found.</p>
          <button type="button" onClick={() => navigate("/dashboard/admin/suppliers")} className="flex items-center gap-2 text-green-500 text-sm hover:underline">
            <ArrowLeft size={15} /> Back to Suppliers
          </button>
        </div>
      </DashboardLayout>
    );
  }

  const orders = getSupplierOrders(supplier.id);
  const stats  = getSupplierStats(supplier.id);

  return (
    <DashboardLayout role="admin">
      <DashboardPage
        header={
          <DetailHeader
            title={supplier.name}
            backTo="/dashboard/admin/suppliers"
            backLabel="Back to Suppliers"
            badge={<ActiveBadge active={supplier.active} color="#5ac422" />}
            action={
              <ActionButton
                size="sm"
                onClick={() =>
                  navigate(`/dashboard/admin/suppliers/${supplier.id}/edit`, {
                    state: { from: `/dashboard/admin/suppliers/${supplier.id}` },
                  })
                }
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
            <DashboardCard index={0} title="Supplier Info" autoHeight withBackground={false} className="max-lg:order-1">
              <DetailRow label="City">{supplier.city}</DetailRow>
              <DetailRow label="Email">{supplier.email}</DetailRow>
              <DetailRow label="Phone">{supplier.phone}</DetailRow>
            </DashboardCard>

            <DashboardCard index={1} title="Performance" autoHeight withBackground={false} className="max-lg:order-3">
              <DetailRow label="Total Orders">{stats.totalOrders}</DetailRow>
              <DetailRow label="Completion Rate">{stats.completionRate}%</DetailRow>
              <DetailRow label="Avg Delivery">{stats.avgDeliveryDays} days</DetailRow>
              <DetailRow label="Rating">{stats.rating ? `${stats.rating} / 5` : "—"}</DetailRow>
            </DashboardCard>
          </div>

          <div className="flex flex-col gap-6 max-lg:contents">
            <DashboardCard index={2} title="Recent Orders" autoHeight withBackground={false} className="max-lg:order-2">
              <OrderRows
                className="-mt-3"
                orders={orders.map((o) => ({
                  id: o.id,
                  detail: o.store,
                  status: o.status,
                  amount: `$${o.total.toFixed(2)}`,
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
