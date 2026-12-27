import { getProductById } from "../../data/mockProducts.js";
import { mockSuppliers } from "../../data/mockSuppliers.js";
import { assignOrderSupplier, type Order } from "../../data/mockOrders.js";
import {
  mockNotifications,
  setNotificationStatus,
  type NotificationReason,
} from "../../data/mockNotifications.js";
import type { ActionSheetGroup } from "./components/ActionSheet.js";

/** Admin notifications that are handled by giving the order to another supplier. */
export const SUPPLIER_ASSIGNABLE: NotificationReason[] = ["supplier_rejected", "no_supplier"];

/** Other active suppliers, those that can print this order first. */
export function getSupplierGroups(order: Order, onSelect: (supplierId: string, name: string) => void): ActionSheetGroup[] {
  const tech = getProductById(order.productId)?.printSettings.tech;
  const others = mockSuppliers.filter((s) => s.isActive && s.id !== order.supplierId);
  const fits = (s: (typeof others)[number]) => s.technologies.some((x) => x === tech) && s.materials.includes(order.material);
  const items = (list: typeof others) =>
    list.map((s) => ({
      label: s.name,
      detail: `${s.city} · ${s.technologies.join(", ")} · ${s.materials.join(", ")}`,
      onSelect: () => onSelect(s.id, s.name),
    }));
  return [
    { title: `Can Print ${tech ?? ""} ${order.material}`, items: items(others.filter(fits)) },
    { title: "Other Suppliers", items: items(others.filter((s) => !fits(s))) },
  ];
}

/** Sends the order to another supplier and resolves the Admin notifications that asked for it. Returns the undo. */
export function reassignOrder(order: Order, supplierId: string): () => void {
  const { supplierId: oldSupplier, status: oldStatus } = order;
  const handled = mockNotifications
    .filter((n) => n.role === "admin" && n.orderId === order.id && n.status !== "resolved" && SUPPLIER_ASSIGNABLE.includes(n.reason))
    .map((n) => ({ id: n.id, status: n.status }));

  assignOrderSupplier(order.id, supplierId);
  handled.forEach((n) => setNotificationStatus(n.id, "resolved"));

  return () => {
    assignOrderSupplier(order.id, oldSupplier, oldStatus);
    handled.forEach((n) => setNotificationStatus(n.id, n.status));
  };
}
