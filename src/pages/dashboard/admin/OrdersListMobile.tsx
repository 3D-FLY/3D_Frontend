import OrderCardsMobile from "../../../features/dashboard/components/OrderCardsMobile.js";
import { formatDate, type AdminOrderRow } from "./adminOrders.js";

interface OrdersListMobileProps {
  orders: AdminOrderRow[];
  onSelect: (order: AdminOrderRow) => void;
  /** Hide the status pill (used for the Print History list, where everything is DONE). */
  showStatus?: boolean;
  className?: string;
}

/** Mobile replacement for the admin orders table. */
export default function OrdersListMobile({
  orders,
  onSelect,
  showStatus = true,
  className = "",
}: OrdersListMobileProps) {
  return (
    <OrderCardsMobile
      className={className}
      items={orders.map((order) => ({
        key: order.id,
        number: `#${order.orderId}`,
        title: order.store,
        date: formatDate(order.date),
        amount: order.total,
        ...(showStatus && { status: order.status }),
      }))}
      onSelect={(key) => {
        const order = orders.find((o) => o.id === key);
        if (order) onSelect(order);
      }}
    />
  );
}
