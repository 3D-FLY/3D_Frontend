import type { OrderStatusKey } from "../constants/orderStatusConfig.js";
import { demoDate } from "./demoDates.js";
import { isDemoEmpty } from "./demoMode.js";
import { DISPUTE_ELIGIBLE, mockNotifications, setNotificationStatus, syncNotificationsWithOrder } from "./mockNotifications.js";

export interface ShippingAddress {
  street: string;
  city: string;
  country: string;
}

export interface TimelineStep {
  step: string;
  date: string | null;
  done: boolean;
  active?: boolean;
}

export interface Order {
  id: string;
  productId: string;
  sellerId: string;
  supplierId: string;
  platform: string;
  material: string;
  color: string;
  colorName: string;
  quantity: number;
  shippingAddress: ShippingAddress;
  status: OrderStatusKey;
  createdAt: string;
  sellerPrice: number;
  supplierCost: number;
  platformFee: number;
  timeline: TimelineStep[];
  /** Why the supplier last stopped the order. Read it only while the status is "issue". */
  supplierIssue?: { rejected: boolean; reason: string };
  /** The seller opened a dispute on this order. */
  disputed?: boolean;
}

const DONE_TIMELINE = (d1: string, d2: string, d3: string, d4: string, d5: string): TimelineStep[] => [
  { step: "Order Placed",     date: d1, done: true  },
  { step: "Sent to Supplier", date: d2, done: true  },
  { step: "Printer",          date: d3, done: true  },
  { step: "Shipped",          date: d4, done: true  },
  { step: "DONE",        date: d5, done: true  },
];

const SHIPPED_TIMELINE = (d1: string, d2: string, d3: string, d4: string): TimelineStep[] => [
  { step: "Order Placed",     date: d1, done: true  },
  { step: "Sent to Supplier", date: d2, done: true  },
  { step: "Printer",          date: d3, done: true  },
  { step: "Shipped",          date: d4, done: true, active: true },
  { step: "DONE",        date: null, done: false },
];

const PRINTING_TIMELINE = (d1: string, d2: string): TimelineStep[] => [
  { step: "Order Placed",     date: d1, done: true  },
  { step: "Sent to Supplier", date: d2, done: true  },
  { step: "Printer",          date: null, done: false, active: true },
  { step: "Shipped",          date: null, done: false },
  { step: "DONE",        date: null, done: false },
];

const ISSUE_TIMELINE = (d1: string, d2: string, d3: string): TimelineStep[] => [
  { step: "Order Placed",     date: d1, done: true  },
  { step: "Sent to Supplier", date: d2, done: true  },
  { step: "Printer",          date: d3, done: true  },
  { step: "Shipped",          date: null, done: false, active: true },
  { step: "DONE",        date: null, done: false },
];

const PENDING_TIMELINE = (d1: string): TimelineStep[] => [
  { step: "Order Placed",     date: d1, done: true, active: true },
  { step: "Sent to Supplier", date: null, done: false },
  { step: "Printer",          date: null, done: false },
  { step: "Shipped",          date: null, done: false },
  { step: "DONE",        date: null, done: false },
];

const ACCEPTED_TIMELINE = (d1: string, d2: string): TimelineStep[] => [
  { step: "Order Placed",     date: d1, done: true  },
  { step: "Sent to Supplier", date: d2, done: true, active: true },
  { step: "Printer",          date: null, done: false },
  { step: "Shipped",          date: null, done: false },
  { step: "DONE",        date: null, done: false },
];

const READY_TIMELINE = (d1: string, d2: string, d3: string): TimelineStep[] => [
  { step: "Order Placed",     date: d1, done: true  },
  { step: "Sent to Supplier", date: d2, done: true  },
  { step: "Printer",          date: d3, done: true, active: true },
  { step: "Shipped",          date: null, done: false },
  { step: "DONE",        date: null, done: false },
];

const CANCELLED_TIMELINE = (d1: string): TimelineStep[] => [
  { step: "Order Placed",     date: d1, done: true  },
  { step: "Sent to Supplier", date: null, done: false },
  { step: "Printer",          date: null, done: false },
  { step: "Shipped",          date: null, done: false },
  { step: "DONE",        date: null, done: false },
];

/** An older completed order: printed the next day, shipped after two, delivered after four. */
function pastOrder(order: Omit<Order, "status" | "timeline">): Order {
  const after = (hours: number) => new Date(Date.parse(order.createdAt) + hours * 3_600_000).toISOString();
  return {
    ...order,
    status: "delivered",
    timeline: DONE_TIMELINE(order.createdAt, after(0.25), after(24), after(48), after(96)),
  };
}

// Dates below are literals around DEMO_TODAY; mockOrders holds them moved to the present.
const rawOrders: Order[] = [
  {
    id: "#0041", productId: "SEL-001-PRD-001", sellerId: "SEL-001", supplierId: "SUP-001",
    platform: "shopify", material: "PLA", color: "#222222", colorName: "Black", quantity: 2,
    shippingAddress: { street: "45 Baker Street", city: "London", country: "UK" },
    status: "in_production", createdAt: "2025-05-12T09:14:00Z",
    sellerPrice: 22, supplierCost: 8, platformFee: 4.4,
    timeline: PRINTING_TIMELINE("2025-05-12 09:14", "2025-05-12 09:20"),
  },
  {
    id: "#0040", productId: "SEL-001-PRD-002", sellerId: "SEL-001", supplierId: "SUP-002",
    platform: "woocommerce", material: "PETG", color: "#d1d5db", colorName: "Silver", quantity: 1,
    shippingAddress: { street: "12 Fifth Avenue", city: "New York", country: "USA" },
    status: "shipped", createdAt: "2025-05-10T11:02:00Z",
    sellerPrice: 67.5, supplierCost: 10, platformFee: 6.75,
    timeline: SHIPPED_TIMELINE("2025-05-10 11:02", "2025-05-10 11:15", "2025-05-11 08:00", "2025-05-12 14:30"),
  },
  {
    id: "#0039", productId: "SEL-001-PRD-003", sellerId: "SEL-001", supplierId: "SUP-003",
    platform: "wix", material: "Nylon", color: "#22c55e", colorName: "Green", quantity: 1,
    shippingAddress: { street: "8 Rothschild Blvd", city: "Tel Aviv", country: "Israel" },
    status: "delivered", createdAt: "2025-05-08T10:05:00Z",
    sellerPrice: 34.99, supplierCost: 6, platformFee: 3.5,
    timeline: DONE_TIMELINE("2025-05-08 10:05", "2025-05-08 10:22", "2025-05-09 07:30", "2025-05-10 13:00", "2025-05-12 16:45"),
  },
  {
    id: "#0038", productId: "SEL-001-PRD-004", sellerId: "SEL-001", supplierId: "SUP-001",
    platform: "amazon", material: "Resin", color: "#ef4444", colorName: "Red", quantity: 3,
    shippingAddress: { street: "22 Friedrichstraße", city: "Berlin", country: "Germany" },
    status: "issue", createdAt: "2025-05-06T08:55:00Z",
    sellerPrice: 29.67, supplierCost: 14, platformFee: 8.9,
    timeline: ISSUE_TIMELINE("2025-05-06 08:55", "2025-05-06 09:10", "2025-05-07 10:00"),
  },
  {
    id: "#0037", productId: "SEL-001-PRD-001", sellerId: "SEL-001", supplierId: "SUP-002",
    platform: "shopify", material: "PLA", color: "#f9fafb", colorName: "White", quantity: 1,
    shippingAddress: { street: "200 Broadway", city: "New York", country: "USA" },
    status: "delivered", createdAt: "2025-05-03T08:00:00Z",
    sellerPrice: 42, supplierCost: 8, platformFee: 4.2,
    timeline: DONE_TIMELINE("2025-05-03 08:00", "2025-05-03 08:15", "2025-05-04 09:00", "2025-05-05 11:30", "2025-05-07 14:20"),
  },
  {
    id: "#0036", productId: "SEL-001-PRD-003", sellerId: "SEL-001", supplierId: "SUP-003",
    platform: "etsy", material: "PETG", color: "#3b82f6", colorName: "Blue", quantity: 2,
    shippingAddress: { street: "5 HaYarkon Street", city: "Tel Aviv", country: "Israel" },
    status: "shipped", createdAt: "2025-04-30T09:40:00Z",
    sellerPrice: 34.99, supplierCost: 6, platformFee: 7.0,
    timeline: SHIPPED_TIMELINE("2025-04-30 09:40", "2025-04-30 10:00", "2025-05-01 08:00", "2025-05-02 12:00"),
  },
  {
    id: "#0035", productId: "SEL-001-PRD-005", sellerId: "SEL-001", supplierId: "SUP-001",
    platform: "shopify", material: "ABS", color: "#9ca3af", colorName: "Gray", quantity: 1,
    shippingAddress: { street: "31 Unter den Linden", city: "Berlin", country: "Germany" },
    status: "delivered", createdAt: "2025-04-28T11:00:00Z",
    sellerPrice: 58, supplierCost: 12, platformFee: 5.8,
    timeline: DONE_TIMELINE("2025-04-28 11:00", "2025-04-28 11:20", "2025-04-29 09:00", "2025-04-30 10:00", "2025-05-02 15:30"),
  },
  {
    id: "#0034", productId: "SEL-001-PRD-002", sellerId: "SEL-001", supplierId: "SUP-002",
    platform: "woocommerce", material: "PETG", color: "#f97316", colorName: "Orange", quantity: 1,
    shippingAddress: { street: "88 Wall Street", city: "New York", country: "USA" },
    status: "in_production", createdAt: "2025-04-25T10:30:00Z",
    sellerPrice: 67.5, supplierCost: 10, platformFee: 6.75,
    timeline: PRINTING_TIMELINE("2025-04-25 10:30", "2025-04-25 10:45"),
  },
  {
    id: "#0033", productId: "SEL-001-PRD-004", sellerId: "SEL-001", supplierId: "SUP-001",
    platform: "shopify", material: "Resin", color: "#a855f7", colorName: "Purple", quantity: 1,
    shippingAddress: { street: "14 Alexanderplatz", city: "Berlin", country: "Germany" },
    status: "delivered", createdAt: "2025-04-22T09:00:00Z",
    sellerPrice: 89, supplierCost: 14, platformFee: 8.9,
    timeline: DONE_TIMELINE("2025-04-22 09:00", "2025-04-22 09:15", "2025-04-23 08:00", "2025-04-24 12:30", "2025-04-26 17:00"),
  },
  {
    id: "#0032", productId: "SEL-001-PRD-006", sellerId: "SEL-001", supplierId: "SUP-003",
    platform: "ebay", material: "Nylon", color: "#eab308", colorName: "Yellow", quantity: 1,
    shippingAddress: { street: "17 Dizengoff Street", city: "Tel Aviv", country: "Israel" },
    status: "issue", createdAt: "2025-04-19T08:30:00Z",
    sellerPrice: 75, supplierCost: 18, platformFee: 7.5,
    timeline: ISSUE_TIMELINE("2025-04-19 08:30", "2025-04-19 08:50", "2025-04-20 09:00"),
  },
  {
    id: "#0042", productId: "SEL-001-PRD-001", sellerId: "SEL-001", supplierId: "SUP-001",
    platform: "shopify", material: "PLA", color: "#3b82f6", colorName: "Blue", quantity: 1,
    shippingAddress: { street: "9 Kurfürstendamm", city: "Berlin", country: "Germany" },
    status: "pending", createdAt: "2025-05-14T09:00:00Z",
    sellerPrice: 22, supplierCost: 8, platformFee: 2.2,
    timeline: PENDING_TIMELINE("2025-05-14 09:00"),
  },
  {
    id: "#0046", productId: "SEL-003-PRD-004", sellerId: "SEL-003", supplierId: "SUP-001",
    platform: "amazon", material: "ABS", color: "#6b7280", colorName: "Gray", quantity: 2,
    shippingAddress: { street: "55 Potsdamer Platz", city: "Berlin", country: "Germany" },
    status: "pending", createdAt: "2025-05-14T13:20:00Z",
    sellerPrice: 35, supplierCost: 14, platformFee: 7.0,
    timeline: PENDING_TIMELINE("2025-05-14 13:20"),
  },
  {
    id: "#0043", productId: "SEL-002-PRD-003", sellerId: "SEL-002", supplierId: "SUP-001",
    platform: "wix", material: "PLA", color: "#5ac422", colorName: "Green", quantity: 1,
    shippingAddress: { street: "3 Torstraße", city: "Berlin", country: "Germany" },
    status: "accepted", createdAt: "2025-05-13T10:00:00Z",
    sellerPrice: 18, supplierCost: 6, platformFee: 1.8,
    timeline: ACCEPTED_TIMELINE("2025-05-13 10:00", "2025-05-13 10:10"),
  },
  {
    id: "#0047", productId: "SEL-001-PRD-002", sellerId: "SEL-001", supplierId: "SUP-001",
    platform: "ebay", material: "ABS", color: "#6b7280", colorName: "Gray", quantity: 1,
    shippingAddress: { street: "77 Prenzlauer Allee", city: "Berlin", country: "Germany" },
    status: "shipped", createdAt: "2025-05-14T08:00:00Z",
    sellerPrice: 28, supplierCost: 10, platformFee: 2.8,
    timeline: SHIPPED_TIMELINE("2025-05-14 08:00", "2025-05-14 08:15", "2025-05-14 10:00", "2025-05-14 12:30"),
  },
  {
    id: "#0044", productId: "SEL-003-PRD-002", sellerId: "SEL-003", supplierId: "SUP-004",
    platform: "amazon", material: "ABS", color: "#ffffff", colorName: "White", quantity: 1,
    shippingAddress: { street: "10 Oxford Street", city: "London", country: "UK" },
    status: "ready", createdAt: "2025-05-11T09:00:00Z",
    sellerPrice: 28, supplierCost: 10, platformFee: 2.8,
    timeline: READY_TIMELINE("2025-05-11 09:00", "2025-05-11 09:20", "2025-05-12 12:00"),
  },
  {
    id: "#0045", productId: "SEL-002-PRD-001", sellerId: "SEL-002", supplierId: "SUP-005",
    platform: "etsy", material: "PLA", color: "#facc15", colorName: "Yellow", quantity: 1,
    shippingAddress: { street: "2-1 Shibuya", city: "Tokyo", country: "Japan" },
    status: "cancelled", createdAt: "2025-05-04T09:00:00Z",
    sellerPrice: 22, supplierCost: 8, platformFee: 0,
    timeline: CANCELLED_TIMELINE("2025-05-04 09:00"),
  },
  // ─── History: completed orders of earlier months ───
  pastOrder({
    id: "#0031", productId: "SEL-001-PRD-001", sellerId: "SEL-001", supplierId: "SUP-001",
    platform: "shopify", material: "PLA", color: "#facc15", colorName: "Yellow", quantity: 2,
    shippingAddress: { street: "14 Alexanderplatz", city: "Berlin", country: "Germany" },
    createdAt: "2025-04-15T10:20:00Z",
    sellerPrice: 22, supplierCost: 8, platformFee: 4.4,
  }),
  pastOrder({
    id: "#0030", productId: "SEL-001-PRD-004", sellerId: "SEL-001", supplierId: "SUP-001",
    platform: "amazon", material: "ABS", color: "#6b7280", colorName: "Gray", quantity: 1,
    shippingAddress: { street: "14 Alexanderplatz", city: "Berlin", country: "Germany" },
    createdAt: "2025-04-10T08:45:00Z",
    sellerPrice: 35, supplierCost: 14, platformFee: 3.5,
  }),
  pastOrder({
    id: "#0029", productId: "SEL-001-PRD-003", sellerId: "SEL-001", supplierId: "SUP-003",
    platform: "etsy", material: "PETG", color: "#3b82f6", colorName: "Blue", quantity: 2,
    shippingAddress: { street: "5 HaYarkon Street", city: "Tel Aviv", country: "Israel" },
    createdAt: "2025-04-06T12:10:00Z",
    sellerPrice: 18, supplierCost: 6, platformFee: 3.6,
  }),
  pastOrder({
    id: "#0028", productId: "SEL-003-PRD-002", sellerId: "SEL-003", supplierId: "SUP-004",
    platform: "amazon", material: "ABS", color: "#6b7280", colorName: "Gray", quantity: 1,
    shippingAddress: { street: "10 Oxford Street", city: "London", country: "UK" },
    createdAt: "2025-04-01T09:30:00Z",
    sellerPrice: 28, supplierCost: 10, platformFee: 2.8,
  }),
  pastOrder({
    id: "#0027", productId: "SEL-001-PRD-006", sellerId: "SEL-001", supplierId: "SUP-001",
    platform: "shopify", material: "PETG", color: "#f97316", colorName: "Orange", quantity: 2,
    shippingAddress: { street: "14 Alexanderplatz", city: "Berlin", country: "Germany" },
    createdAt: "2025-03-26T11:00:00Z",
    sellerPrice: 45, supplierCost: 18, platformFee: 9.0,
  }),
  pastOrder({
    id: "#0026", productId: "SEL-001-PRD-001", sellerId: "SEL-001", supplierId: "SUP-002",
    platform: "woocommerce", material: "ABS", color: "#3b82f6", colorName: "Blue", quantity: 1,
    shippingAddress: { street: "88 Wall Street", city: "New York", country: "USA" },
    createdAt: "2025-03-19T14:05:00Z",
    sellerPrice: 22, supplierCost: 8, platformFee: 2.2,
  }),
  pastOrder({
    id: "#0025", productId: "SEL-002-PRD-001", sellerId: "SEL-002", supplierId: "SUP-005",
    platform: "etsy", material: "PLA", color: "#facc15", colorName: "Yellow", quantity: 1,
    shippingAddress: { street: "2-1 Shibuya", city: "Tokyo", country: "Japan" },
    createdAt: "2025-03-12T07:50:00Z",
    sellerPrice: 22, supplierCost: 8, platformFee: 2.2,
  }),
  pastOrder({
    id: "#0024", productId: "SEL-001-PRD-005", sellerId: "SEL-001", supplierId: "SUP-001",
    platform: "ebay", material: "TPU", color: "#6b7280", colorName: "Gray", quantity: 3,
    shippingAddress: { street: "14 Alexanderplatz", city: "Berlin", country: "Germany" },
    createdAt: "2025-03-05T10:15:00Z",
    sellerPrice: 30, supplierCost: 12, platformFee: 9.0,
  }),
  pastOrder({
    id: "#0023", productId: "SEL-001-PRD-002", sellerId: "SEL-001", supplierId: "SUP-001",
    platform: "shopify", material: "PETG", color: "#ffffff", colorName: "White", quantity: 2,
    shippingAddress: { street: "14 Alexanderplatz", city: "Berlin", country: "Germany" },
    createdAt: "2025-02-25T09:40:00Z",
    sellerPrice: 28, supplierCost: 10, platformFee: 5.6,
  }),
  pastOrder({
    id: "#0022", productId: "SEL-001-PRD-003", sellerId: "SEL-001", supplierId: "SUP-001",
    platform: "wix", material: "PLA", color: "#ef4444", colorName: "Red", quantity: 3,
    shippingAddress: { street: "14 Alexanderplatz", city: "Berlin", country: "Germany" },
    createdAt: "2025-02-16T13:25:00Z",
    sellerPrice: 18, supplierCost: 6, platformFee: 5.4,
  }),
  pastOrder({
    id: "#0021", productId: "SEL-003-PRD-004", sellerId: "SEL-003", supplierId: "SUP-001",
    platform: "amazon", material: "ABS", color: "#ffffff", colorName: "White", quantity: 1,
    shippingAddress: { street: "14 Alexanderplatz", city: "Berlin", country: "Germany" },
    createdAt: "2025-02-08T08:30:00Z",
    sellerPrice: 35, supplierCost: 14, platformFee: 3.5,
  }),
  pastOrder({
    id: "#0020", productId: "SEL-001-PRD-004", sellerId: "SEL-001", supplierId: "SUP-001",
    platform: "shopify", material: "ABS", color: "#6b7280", colorName: "Gray", quantity: 2,
    shippingAddress: { street: "14 Alexanderplatz", city: "Berlin", country: "Germany" },
    createdAt: "2025-01-29T10:00:00Z",
    sellerPrice: 35, supplierCost: 14, platformFee: 7.0,
  }),
  pastOrder({
    id: "#0019", productId: "SEL-001-PRD-001", sellerId: "SEL-001", supplierId: "SUP-003",
    platform: "etsy", material: "PLA", color: "#facc15", colorName: "Yellow", quantity: 1,
    shippingAddress: { street: "5 HaYarkon Street", city: "Tel Aviv", country: "Israel" },
    createdAt: "2025-01-18T11:45:00Z",
    sellerPrice: 22, supplierCost: 8, platformFee: 2.2,
  }),
  pastOrder({
    id: "#0018", productId: "SEL-001-PRD-002", sellerId: "SEL-001", supplierId: "SUP-001",
    platform: "amazon", material: "ABS", color: "#6b7280", colorName: "Gray", quantity: 3,
    shippingAddress: { street: "14 Alexanderplatz", city: "Berlin", country: "Germany" },
    createdAt: "2025-01-07T09:10:00Z",
    sellerPrice: 28, supplierCost: 10, platformFee: 8.4,
  }),
  pastOrder({
    id: "#0017", productId: "SEL-001-PRD-006", sellerId: "SEL-001", supplierId: "SUP-001",
    platform: "shopify", material: "PLA", color: "#facc15", colorName: "Gold", quantity: 1,
    shippingAddress: { street: "14 Alexanderplatz", city: "Berlin", country: "Germany" },
    createdAt: "2024-12-27T12:30:00Z",
    sellerPrice: 45, supplierCost: 18, platformFee: 4.5,
  }),
  pastOrder({
    id: "#0016", productId: "SEL-001-PRD-001", sellerId: "SEL-001", supplierId: "SUP-001",
    platform: "ebay", material: "PLA", color: "#facc15", colorName: "Yellow", quantity: 3,
    shippingAddress: { street: "14 Alexanderplatz", city: "Berlin", country: "Germany" },
    createdAt: "2024-12-15T10:50:00Z",
    sellerPrice: 22, supplierCost: 8, platformFee: 6.6,
  }),
  pastOrder({
    id: "#0015", productId: "SEL-002-PRD-003", sellerId: "SEL-002", supplierId: "SUP-001",
    platform: "wix", material: "PLA", color: "#5ac422", colorName: "Green", quantity: 2,
    shippingAddress: { street: "14 Alexanderplatz", city: "Berlin", country: "Germany" },
    createdAt: "2024-12-04T08:15:00Z",
    sellerPrice: 18, supplierCost: 6, platformFee: 3.6,
  }),
  pastOrder({
    id: "#0014", productId: "SEL-001-PRD-005", sellerId: "SEL-001", supplierId: "SUP-001",
    platform: "shopify", material: "PLA", color: "#3b82f6", colorName: "Blue", quantity: 2,
    shippingAddress: { street: "14 Alexanderplatz", city: "Berlin", country: "Germany" },
    createdAt: "2024-11-22T09:20:00Z",
    sellerPrice: 30, supplierCost: 12, platformFee: 6.0,
  }),
  pastOrder({
    id: "#0013", productId: "SEL-001-PRD-003", sellerId: "SEL-001", supplierId: "SUP-002",
    platform: "woocommerce", material: "PLA", color: "#ef4444", colorName: "Red", quantity: 1,
    shippingAddress: { street: "88 Wall Street", city: "New York", country: "USA" },
    createdAt: "2024-11-09T13:00:00Z",
    sellerPrice: 18, supplierCost: 6, platformFee: 1.8,
  }),
  pastOrder({
    id: "#0012", productId: "SEL-001-PRD-004", sellerId: "SEL-001", supplierId: "SUP-001",
    platform: "shopify", material: "ABS", color: "#6b7280", colorName: "Gray", quantity: 1,
    shippingAddress: { street: "14 Alexanderplatz", city: "Berlin", country: "Germany" },
    createdAt: "2024-10-28T10:40:00Z",
    sellerPrice: 35, supplierCost: 14, platformFee: 3.5,
  }),
];

/** Newest first. */
export const mockOrders: Order[] = (isDemoEmpty ? [] : rawOrders)
  .map((o) => ({
    ...o,
    createdAt: demoDate(o.createdAt),
    timeline: o.timeline.map((t) => ({ ...t, date: t.date && demoDate(t.date) })),
  }))
  .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id));

export function getOrdersByProductId(productId: string): Order[] {
  return mockOrders.filter((o) => o.productId === productId);
}

/** Remembers the order and its notifications. Returns the way back. */
function rememberOrder(order: Order): () => void {
  const before = { ...order };
  const notifications = mockNotifications.filter((n) => n.orderId === order.id).map(({ id, status }) => ({ id, status }));
  return () => {
    // These two may not have existed before.
    delete order.supplierIssue;
    delete order.disputed;
    Object.assign(order, before);
    notifications.forEach((n) => setNotificationStatus(n.id, n.status));
  };
}

// Each of these changes the data at once and returns the undo, which also serves an action that failed.

export function updateOrderStatus(orderId: string, status: OrderStatusKey): () => void {
  const order = mockOrders.find((o) => o.id === orderId || o.id.replace("#", "") === orderId);
  if (!order) return () => {};
  const undo = rememberOrder(order);
  order.status = status;
  syncNotificationsWithOrder(order.id, status);
  return undo;
}

/** The supplier rejects a new order, or reports a problem with one they accepted. Admin sees the reason and can reassign it. */
export function reportSupplierIssue(orderId: string, reason: string): () => void {
  const order = mockOrders.find((o) => o.id === orderId);
  if (!order) return () => {};
  const rejected = order.status === "pending";
  const undo = updateOrderStatus(order.id, "issue");
  order.supplierIssue = { rejected, reason };
  return undo;
}

/** Opens a dispute, and moves the seller's open notifications about a problem with this order to In Progress. */
export function openOrderDispute(orderId: string): () => void {
  const order = mockOrders.find((o) => o.id === orderId);
  if (!order) return () => {};
  const undo = rememberOrder(order);
  order.disputed = true;
  mockNotifications
    .filter((n) => n.role === "seller" && n.orderId === orderId && n.status === "open" && DISPUTE_ELIGIBLE.includes(n.reason))
    .forEach((n) => setNotificationStatus(n.id, "in_progress"));
  return undo;
}

/** Gives the order to another supplier. It waits for their answer. */
export function assignOrderSupplier(orderId: string, supplierId: string): () => void {
  const order = mockOrders.find((o) => o.id === orderId);
  if (!order) return () => {};
  const undo = rememberOrder(order);
  order.supplierId = supplierId;
  updateOrderStatus(order.id, "pending");
  return undo;
}
