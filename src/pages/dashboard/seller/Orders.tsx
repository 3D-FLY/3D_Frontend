import { useState, useMemo, useRef, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useSearchParams } from "react-router-dom";
import { Package, MoreHorizontal } from "lucide-react";
import DashboardLayout from "../../../features/dashboard/DashboardLayout.js";
import ActionButton from "../../../features/dashboard/components/ActionButton.js";
import DashboardCard from "../../../features/dashboard/components/DashboardCard.js";
import DashboardPage, { DashboardPageTitle } from "../../../features/dashboard/components/DashboardPage.js";
import DashboardTable from "../../../features/dashboard/components/DashboardTable.js";
import OrderStatusPill from "../../../features/dashboard/components/OrderStatusPill.js";
import ListEmpty from "../../../features/dashboard/components/ListEmpty.js";
import ListFade from "../../../features/dashboard/components/ListFade.js";
import { useOpenFromList } from "../../../features/dashboard/useOpenFromList.js";
import OrderCardsMobile from "../../../features/dashboard/components/OrderCardsMobile.js";
import StatusFilterChips, { parseStatusFilter, type StatusFilter } from "../../../features/dashboard/components/StatusFilterChips.js";
import type { OrderStatusKey as OrderStatus } from "../../../constants/orderStatusConfig.js";
import { mockOrders as sharedOrders, openOrderDispute } from "../../../data/mockOrders.js";
import { mockProducts } from "../../../data/mockProducts.js";
import { mockSuppliers } from "../../../data/mockSuppliers.js";
import { CURRENT_SELLER_ID } from "../../../data/currentUser.js";
import DisputeModal from "./DisputeModal.js";
import shopifyIcon from "../../../assets/icons/shops/shopify-icon.svg?url";
import ebayIcon from "../../../assets/icons/shops/ebay-icon.svg?url";
import woocommerceIcon from "../../../assets/icons/shops/woocommerce-icon.svg?url";
import wixIcon from "../../../assets/icons/shops/wix-company-icon.svg?url";
import amazonIcon from "../../../assets/icons/shops/amazon-icon.svg?url";
import etsyIcon from "../../../assets/icons/shops/etsy-icon.svg?url";
import { MENU_ITEM_FOCUS, useMenu } from "../../../features/dashboard/useMenu.js";
import { useMotionPresets } from "../../../features/dashboard/motion.js";
import EmptyLine from "../../../features/dashboard/components/EmptyLine.js";
import { useDashboardAction } from "../../../features/dashboard/useDashboardAction.js";
import ActionBar from "../../../features/dashboard/components/ActionBar.js";

// ─── Platform maps ────────────────────────────────────────────────────────────

const PLATFORM_ICONS: Record<string, string> = {
  shopify: shopifyIcon,
  ebay: ebayIcon,
  woocommerce: woocommerceIcon,
  wix: wixIcon,
  amazon: amazonIcon,
  etsy: etsyIcon,
};

const PLATFORM_LABELS: Record<string, string> = {
  shopify: "Shopify",
  ebay: "eBay",
  woocommerce: "WooCommerce",
  wix: "Wix",
  amazon: "Amazon",
  etsy: "Etsy",
};

// ─── Types ────────────────────────────────────────────────────────────────────

interface SellerOrder {
  id: string;
  product: { name: string; image: string };
  platform: string;
  supplier: { city: string; country: string };
  date: string;
  status: OrderStatus;
  total: number;
}

// ─── Derived data ─────────────────────────────────────────────────────────────

/** Built on every visit, so a status changed elsewhere shows up right away. */
const getSellerOrders = (): SellerOrder[] => sharedOrders
  .filter((o) => o.sellerId === CURRENT_SELLER_ID)
  .map((o) => {
    const product = mockProducts.find((p) => p.id === o.productId);
    const supplier = mockSuppliers.find((s) => s.id === o.supplierId);
    return {
      id: o.id,
      product: { name: product?.name ?? "Unknown", image: product?.image ?? "" },
      platform: o.platform,
      supplier: { city: supplier?.city ?? "Unknown", country: supplier?.country ?? "Unknown" },
      date: o.createdAt,
      status: o.status,
      total: o.sellerPrice * o.quantity,
    };
  });

// ─── Constants ────────────────────────────────────────────────────────────────

const PAST_ORDERS_COLUMNS = [
  { key: "order",   header: "Order #" },
  { key: "product", header: "Product" },
  { key: "date",    header: "Date"    },
  { key: "total",   header: "Total", align: "right" as const },
  { key: "action",  header: ""       },
];

const PAST_ORDERS_GRID = "0.7fr 2.2fr 1fr 0.7fr 40px";

const TABLE_COLUMNS = [
  { key: "order",    header: "Order #"  },
  { key: "product",  header: "Product"  },
  { key: "platform", header: "Platform" },
  { key: "supplier", header: "Supplier Location" },
  { key: "date",     header: "Date"     },
  { key: "status",   header: "Status"   },
  { key: "total",    header: "Total", align: "right" as const },
  { key: "action",   header: ""         },
];

const GRID_TEMPLATE = "0.7fr 1.8fr 1.1fr 1.4fr 1fr 1.2fr 0.65fr 40px";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function formatSupplierLocation({ city, country }: { city: string; country: string }): string {
  return `${city}, ${country}`;
}

function ProductCell({ product }: { product: SellerOrder["product"] }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="flex min-w-0 items-center gap-4">
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-zinc-800">
        {imgError || !product.image ? (
          <div className="flex h-full w-full items-center justify-center">
            <Package size={24} className="text-zinc-600" />
          </div>
        ) : (
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover"
            onError={() => setImgError(true)}
          />
        )}
      </div>
      <span className="truncate text-[clamp(12px,1vw,14px)] font-medium text-zinc-100">
        {product.name}
      </span>
    </div>
  );
}

function PlatformIcon({ platform }: { platform: string }) {
  const key = platform.toLowerCase();
  const icon = PLATFORM_ICONS[key];
  const label = PLATFORM_LABELS[key] ?? platform;

  if (icon) {
    return (
      <img src={icon} alt={label} title={label} className="h-5 w-5 object-contain" />
    );
  }

  return (
    <span className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-[11px] font-semibold uppercase text-zinc-400">
      {label}
    </span>
  );
}

function RowMenu({
  order,
  onViewOrder,
  onOpenDispute,
}: {
  order: SellerOrder;
  onViewOrder: () => void;
  onOpenDispute: () => void;
}) {
  const [open, setOpen] = useState(false);
  const presets = useMotionPresets();
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  useMenu({ open, onClose: () => setOpen(false), triggerRef, menuRef });

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return (
    <div ref={ref} data-open={open} className="relative" onClick={(e) => e.stopPropagation()}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/10 hover:text-white max-md:h-11 max-md:w-11"
        aria-label={`Order ${order.id} actions`}
        title={`Order ${order.id} actions`}
      >
        <MoreHorizontal size={18} />
      </button>

      <AnimatePresence>
      {open && (
        <motion.div ref={menuRef} role="menu" aria-label={`Order ${order.id} actions`} {...presets.menu} className="absolute right-0 top-8 z-50 min-w-[160px] rounded-xl border border-white/10 bg-[rgba(5,10,7,0.95)] py-1.5 shadow-xl">
          <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            onClick={() => {
              setOpen(false);
              onViewOrder();
            }}
            className={`${MENU_ITEM_FOCUS} max-md:min-h-11 flex w-full cursor-pointer items-center gap-2.5 px-4 py-2.5 text-sm text-white/70 transition-colors hover:bg-white/[0.06] hover:text-white`}
          >
            View Order <span aria-hidden>→</span>
          </button>
          <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            onClick={() => {
              setOpen(false);
              onOpenDispute();
            }}
            className={`${MENU_ITEM_FOCUS} max-md:min-h-11 flex w-full cursor-pointer items-center gap-2.5 px-4 py-2.5 text-sm text-red-400 transition-colors hover:bg-white/[0.06] hover:text-red-300`}
          >
            Open Dispute <span aria-hidden>⚑</span>
          </button>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function SellerOrdersPage() {
  const open = useOpenFromList();
  const [searchParams, setSearchParams] = useSearchParams();
  const statusFilter = parseStatusFilter(searchParams.get("status"));
  const [search, setSearch]           = useState("");
  const { runFromDialog, notice } = useDashboardAction();
  const [disputeOrder, setDisputeOrder] = useState<SellerOrder | null>(null);
  const [orders] = useState(getSellerOrders);

  const setStatusFilter = (s: StatusFilter) => {
    const next = new URLSearchParams(searchParams);
    if (s === "all") next.delete("status");
    else next.set("status", s);
    setSearchParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      const matchSearch =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.product.name.toLowerCase().includes(q);
      const matchStatus = statusFilter === "all" || o.status === statusFilter;
      return matchSearch && matchStatus && o.status !== "delivered";
    });
  }, [orders, search, statusFilter]);

  const pastOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      const matchSearch =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.product.name.toLowerCase().includes(q);
      return matchSearch && o.status === "delivered";
    });
  }, [orders, search]);

  const openOrder = (id: string) => open(`/dashboard/seller/orders/${id.replace("#", "")}`);

  const mobileCards = (orders: SellerOrder[], showStatus: boolean) => (
    <OrderCardsMobile
      className="md:hidden"
      items={orders.map((o) => ({
        key: o.id,
        number: o.id,
        title: o.product.name,
        date: formatDate(o.date),
        amount: `$${o.total.toFixed(2)}`,
        ...(showStatus && { status: o.status }),
      }))}
      onSelect={openOrder}
      renderAction={(id) => {
        const order = orders.find((o) => o.id === id);
        return order ? (
          <RowMenu
            order={order}
            onViewOrder={() => openOrder(id)}
            onOpenDispute={() => {
              setDisputeOrder(order);
            }}
          />
        ) : null;
      }}
    />
  );

  return (
    <DashboardLayout role="seller">
      <DashboardPage
        header={
          <div className="flex items-center gap-3">
            <DashboardPageTitle className="md:uppercase">Orders</DashboardPageTitle>
            <span className="rounded-full border border-[#5ac422]/30 bg-[#5ac422]/15 px-2.5 py-0.5 text-[13px] font-bold text-[#5ac422]">
              {filtered.length}
            </span>
          </div>
        }
      >
        {/* ── Filters ─────────────────────────────────────────────────── */}
        <div className="flex flex-wrap items-center gap-3">
          <StatusFilterChips value={statusFilter} onChange={setStatusFilter} layoutId="seller-orders-active-pill" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product name or order number…"
            className="min-w-[200px] flex-1 max-md:min-h-11 rounded-md border border-white/10 bg-[rgba(5,10,7,0.7)] px-4 py-2 text-sm text-white outline-none placeholder:text-zinc-400 transition-colors focus:border-[#5ac422]"
          />
        </div>

        {/* ── Table ───────────────────────────────────────────────────── */}
        <DashboardCard title="MY ORDERS" autoHeight bareOnMobile>
          <ListFade id={statusFilter}>
          {filtered.length === 0 ? (
            <ListEmpty items="orders" search={search} filter={statusFilter === "all" ? undefined : "status"} onClear={() => { setSearch(""); setStatusFilter("all"); }} />
          ) : (
            <>
              {mobileCards(filtered, true)}
              <div className="hidden md:block">
                <DashboardTable
                  variant="list"
                  gridTemplateColumns={GRID_TEMPLATE}
                  columns={TABLE_COLUMNS}
                  rows={filtered}
                  getRowKey={(o) => o.id}
                  hoverable
                  scrollable={false}
                  onRowClick={(o) =>
                    openOrder(o.id)
                  }
                  renderCell={(o, key) => {
                    if (key === "order") {
                      return (
                        <span className="truncate text-[clamp(12px,1vw,14px)] font-semibold text-zinc-100">
                          {o.id}
                        </span>
                      );
                    }
                    if (key === "product") {
                      return <ProductCell product={o.product} />;
                    }
                    if (key === "platform") {
                      return <PlatformIcon platform={o.platform} />;
                    }
                    if (key === "supplier") {
                      return (
                        <span className="truncate text-[clamp(12px,1vw,14px)] text-zinc-200">
                          {formatSupplierLocation(o.supplier)}
                        </span>
                      );
                    }
                    if (key === "date") {
                      return (
                        <span className="text-[11px] text-zinc-300">{formatDate(o.date)}</span>
                      );
                    }
                    if (key === "status") {
                      return <OrderStatusPill status={o.status} />;
                    }
                    if (key === "total") {
                      return (
                        <span className="text-[clamp(12px,1vw,14px)] font-semibold text-[#5ac422]">
                          ${o.total.toFixed(2)}
                        </span>
                      );
                    }
                    if (key === "action") {
                      return (
                        <RowMenu
                          order={o}
                          onViewOrder={() =>
                            openOrder(o.id)
                          }
                          onOpenDispute={() => {
                            setDisputeOrder(o);
                          }}
                        />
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

        {/* ── Past Orders — everything marked DONE ───────────────────── */}
        <DashboardCard title="Print History" autoHeight bareOnMobile>
          {pastOrders.length === 0 ? (
            <EmptyLine>No past orders yet.</EmptyLine>
          ) : (
            <>
              {mobileCards(pastOrders, false)}
              <div className="hidden md:block">
                <DashboardTable
                  variant="list"
                  gridTemplateColumns={PAST_ORDERS_GRID}
                  columns={PAST_ORDERS_COLUMNS}
                  rows={pastOrders}
                  getRowKey={(o) => o.id}
                  hoverable
                  scrollable={false}
                  onRowClick={(o) =>
                    openOrder(o.id)
                  }
                  renderCell={(o, key) => {
                    if (key === "order") {
                      return (
                        <span className="truncate text-[clamp(12px,1vw,14px)] font-semibold text-zinc-100">
                          {o.id}
                        </span>
                      );
                    }
                    if (key === "product") {
                      return <ProductCell product={o.product} />;
                    }
                    if (key === "date") {
                      return (
                        <span className="text-[11px] text-zinc-300">{formatDate(o.date)}</span>
                      );
                    }
                    if (key === "total") {
                      return (
                        <span className="text-[clamp(12px,1vw,14px)] font-semibold text-[#5ac422]">
                          ${o.total.toFixed(2)}
                        </span>
                      );
                    }
                    if (key === "action") {
                      return (
                        <RowMenu
                          order={o}
                          onViewOrder={() =>
                            openOrder(o.id)
                          }
                          onOpenDispute={() => {
                            setDisputeOrder(o);
                          }}
                        />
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

      <ActionBar notice={notice} />
      <AnimatePresence>
      {disputeOrder && (
        <DisputeModal
          order={{ ...disputeOrder, productName: disputeOrder.product.name }}
          onClose={() => setDisputeOrder(null)}
          onSubmit={(isRetry) =>
            runFromDialog(
              {
                key: disputeOrder.id,
                apply: () => openOrderDispute(disputeOrder.id),
                done: `Dispute opened for ${disputeOrder.id}`,
                failed: "",
              },
              isRetry,
            )
          }
        />
      )}
      </AnimatePresence>
    </DashboardLayout>
  );
}
