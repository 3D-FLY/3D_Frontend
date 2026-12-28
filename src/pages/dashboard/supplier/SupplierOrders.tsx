import { useMemo, useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import DashboardLayout from "../../../features/dashboard/DashboardLayout.js";
import DashboardCard from "../../../features/dashboard/components/DashboardCard.js";
import DashboardPage, { DashboardPageTitle } from "../../../features/dashboard/components/DashboardPage.js";
import DashboardTable from "../../../features/dashboard/components/DashboardTable.js";
import { getSupplierOrders, type SupplierOrder } from "./mockSupplier.js";
import {
  SUPPLIER_EDITABLE_STATUS_KEYS,
  getStatusConfig,
  type OrderStatusKey,
} from "../../../constants/orderStatusConfig.js";
import ListEmpty from "../../../features/dashboard/components/ListEmpty.js";
import ListFade from "../../../features/dashboard/components/ListFade.js";
import { useOpenFromList } from "../../../features/dashboard/useOpenFromList.js";
import OrderCardsMobile from "../../../features/dashboard/components/OrderCardsMobile.js";
import StatusFilterChips, { parseStatusFilter, type StatusFilter } from "../../../features/dashboard/components/StatusFilterChips.js";
import OrderStatusPill from "../../../features/dashboard/components/OrderStatusPill.js";
import { updateOrderStatus } from "../../../data/mockOrders.js";
import { MENU_ITEM_FOCUS, useMenu } from "../../../features/dashboard/useMenu.js";
import { useKeepFocus } from "../../../features/dashboard/useKeepFocus.js";
import { useMotionPresets } from "../../../features/dashboard/motion.js";
import EmptyLine from "../../../features/dashboard/components/EmptyLine.js";
import { statusFailedText, useDashboardAction } from "../../../features/dashboard/useDashboardAction.js";
import ActionBar from "../../../features/dashboard/components/ActionBar.js";

const GRID_TEMPLATE = "48px 1.6fr 0.7fr 0.8fr 0.7fr 0.5fr 1.1fr 1.1fr 0.9fr 1.2fr 32px";

const PAST_ORDERS_GRID = "48px 1.8fr 1.1fr 0.9fr 32px";

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

const STATUS_OPTIONS = SUPPLIER_EDITABLE_STATUS_KEYS;

function StatusDropdown({
  status,
  disabled,
  onChange,
}: {
  status: OrderStatusKey;
  disabled: boolean;
  onChange: (next: OrderStatusKey) => void;
}) {
  const presets = useMotionPresets();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  useMenu({ open, onClose: () => setOpen(false), triggerRef: buttonRef, menuRef });
  useKeepFocus(buttonRef, disabled, menuRef);
  const [pos, setPos] = useState({ top: 0, left: 0 });

  const placeMenu = () => {
    const el = triggerRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setPos({ top: r.bottom + 4, left: r.left });
  };

  useEffect(() => {
    if (!open) return;
    placeMenu();
    function handler(e: MouseEvent) {
      const t = e.target as Node;
      if (triggerRef.current?.contains(t) || menuRef.current?.contains(t)) return;
      setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    window.addEventListener("scroll", placeMenu, true);
    window.addEventListener("resize", placeMenu);
    return () => {
      document.removeEventListener("mousedown", handler);
      window.removeEventListener("scroll", placeMenu, true);
      window.removeEventListener("resize", placeMenu);
    };
  }, [open]);

  const select = (s: OrderStatusKey) => {
    onChange(s);
    setOpen(false);
  };

  return (
    <div
      ref={triggerRef}
      className="relative"
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Change status, ${getStatusConfig(status).label}`}
        onClick={(e) => { e.stopPropagation(); setOpen((o) => !o); }}
        disabled={disabled}
        className="flex items-center gap-1 transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <OrderStatusPill status={status} />
        <span aria-hidden className="text-[11px] opacity-70">▾</span>
      </button>

      {createPortal(
        <AnimatePresence>
        {open && (
        <motion.div
          ref={menuRef}
          role="menu"
          aria-label="Status"
          {...presets.menu}
          style={{ top: pos.top, left: pos.left }}
          className="fixed z-[200] min-w-[160px] rounded-xl border border-white/10 bg-[rgba(10,18,12,0.97)] py-1.5 shadow-xl"
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          {STATUS_OPTIONS.map((s) => {
            const optionCfg = getStatusConfig(s);
            const isActive = s === status;
            return (
              <button
                key={s}
                type="button"
                role="menuitemradio"
                aria-checked={isActive}
                tabIndex={-1}
                onClick={() => select(s)}
                className={`${MENU_ITEM_FOCUS} flex w-full items-center gap-2.5 px-4 py-2 text-[clamp(12px,1vw,14px)] font-semibold uppercase tracking-wide transition-colors hover:bg-white/[0.06] ${optionCfg.text} ${isActive ? "opacity-100" : "opacity-80 hover:opacity-100"}`}
              >
                <span className={`h-2 w-2 shrink-0 rounded-full ${optionCfg.dot}`} />
                {optionCfg.label}
                {isActive && <span aria-hidden className="ml-auto text-[11px]">✓</span>}
              </button>
            );
          })}
        </motion.div>
        )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  );
}

export default function SupplierOrders() {
  const open = useOpenFromList();
  const [orders, setOrders] = useState<SupplierOrder[]>(() => getSupplierOrders());
  const { run, isBusy, notice } = useDashboardAction();
  const [search, setSearch] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const statusFilter = parseStatusFilter(searchParams.get("status"));

  const setStatusFilter = (s: StatusFilter) => {
    const next = new URLSearchParams(searchParams);
    if (s === "all") next.delete("status");
    else next.set("status", s);
    setSearchParams(next, { replace: true });
  };

  const handleStatusChange = (id: string, next: OrderStatusKey) => {
    const from = orders.find((o) => o.id === id)?.status;
    if (!from || from === next) return;
    const showStatus = (status: OrderStatusKey) =>
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    run({
      key: id,
      apply: () => {
        const undo = updateOrderStatus(id, next);
        showStatus(next);
        return () => {
          undo();
          showStatus(from);
        };
      },
      done: `Order ${id} is now ${getStatusConfig(next).label}`,
      failed: statusFailedText(id, next),
    });
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      const matchSearch =
        !q || o.id.toLowerCase().includes(q) || o.productName.toLowerCase().includes(q);
      const matchStatus = statusFilter === "all" || o.status === statusFilter;
      return matchSearch && matchStatus && o.status !== "delivered";
    });
  }, [orders, search, statusFilter]);

  const pastOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      const matchSearch =
        !q || o.id.toLowerCase().includes(q) || o.productName.toLowerCase().includes(q);
      return matchSearch && o.status === "delivered";
    });
  }, [orders, search]);

  const openOrder = (id: string) => open(`/dashboard/supplier/orders/${id.replace("#", "")}`);

  const mobileCards = (list: SupplierOrder[], showStatus: boolean) => (
    <OrderCardsMobile
      className="md:hidden"
      items={list.map((o) => ({
        key: o.id,
        number: o.id,
        title: `${o.productName} · ${o.tech} · ${o.material} · ×${o.quantity}`,
        date: formatDate(o.date),
        amount: `$${o.payment.toFixed(2)}`,
        ...(showStatus && { status: o.status }),
      }))}
      onSelect={openOrder}
    />
  );

  return (
    <DashboardLayout role="supplier">
      <DashboardPage
        header={
          <div className="flex items-center gap-3">
            <DashboardPageTitle className="md:uppercase">Orders</DashboardPageTitle>
            <span className="rounded-full border border-green-500/30 bg-green-500/15 px-2.5 py-0.5 text-[13px] font-bold text-green-500">
              {filtered.length}
            </span>
          </div>
        }
      >
        {/* ── Filters ─────────────────────────────────────────────────── */}
        <div className="flex flex-wrap items-center gap-3">
          <StatusFilterChips value={statusFilter} onChange={setStatusFilter} layoutId="supplier-orders-active-pill" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product name or order number…"
            className="min-w-[200px] flex-1 max-md:min-h-11 rounded-md border border-white/10 bg-[rgba(5,10,7,0.7)] px-4 py-2 text-sm text-white outline-none placeholder:text-zinc-400 transition-colors focus:border-green-500"
          />
        </div>

        {/* ── Table ───────────────────────────────────────────────────── */}
        <DashboardCard title="MY ORDERS" autoHeight bareOnMobile withBackground={false}>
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
                  columns={[
                    { key: "image",    header: ""             },
                    { key: "product",  header: "Product"      },
                    { key: "tech",     header: "Tech"         },
                    { key: "material", header: "Material"     },
                    { key: "color",    header: "Color"        },
                    { key: "qty",      header: "Qty"          },
                    { key: "date",     header: "Date & Time"  },
                    { key: "dest",     header: "Destination"  },
                    { key: "payment",  header: "Revenue"      },
                    { key: "status",   header: "Status"       },
                    { key: "action",   header: ""             },
                  ]}
                  rows={filtered}
                  getRowKey={(o) => o.id}
                  hoverable
                  scrollable={false}
                  onRowClick={(o: SupplierOrder) => openOrder(o.id)}
                  renderCell={(o: SupplierOrder, key) => {
                    if (key === "image") {
                      return (
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-zinc-800">
                          {o.productImage ? (
                            <img src={o.productImage} alt={o.productName} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-zinc-400 text-[11px] font-bold">3D</div>
                          )}
                        </div>
                      );
                    }
                    if (key === "product") {
                      return <span className="truncate text-[clamp(12px,1vw,14px)] font-semibold text-zinc-100">{o.productName}</span>;
                    }
                    if (key === "tech") {
                      return <span className="text-[12px] text-zinc-300">{o.tech}</span>;
                    }
                    if (key === "material") {
                      return <span className="text-[12px] text-zinc-300">{o.material}</span>;
                    }
                    if (key === "color") {
                      return (
                        <div className="flex items-center gap-1.5">
                          <span
                            className="inline-block h-3.5 w-3.5 shrink-0 rounded-full border border-white/40"
                            style={{ backgroundColor: o.colorHex }}
                          />
                          <span className="text-[12px] text-zinc-300">{o.color}</span>
                        </div>
                      );
                    }
                    if (key === "qty") {
                      return <span className="text-[12px] text-zinc-300">×{o.quantity}</span>;
                    }
                    if (key === "date") {
                      return (
                        <span className="text-[11px] text-zinc-300">
                          {new Date(o.date).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}
                          {" "}
                          {new Date(o.date).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      );
                    }
                    if (key === "dest") {
                      const parts = o.shippingAddress.split(",");
                      const city = parts[1]?.trim() ?? parts[0]?.trim() ?? "—";
                      return <span className="truncate text-[12px] text-zinc-300">{city}</span>;
                    }
                    if (key === "payment") {
                      return <span className="text-[clamp(12px,1vw,14px)] font-semibold text-green-500">${o.payment.toFixed(2)}</span>;
                    }
                    if (key === "status") {
                      return (
                        <StatusDropdown
                          status={o.status}
                          disabled={isBusy(o.id)}
                          onChange={(next) => handleStatusChange(o.id, next)}
                        />
                      );
                    }
                    if (key === "action") {
                      return (
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); openOrder(o.id); }}
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-green-500/10 hover:text-green-500"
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

        {/* ── Past Orders — everything marked DONE ───────────────────── */}
        <DashboardCard title="Print History" autoHeight bareOnMobile withBackground={false}>
          {pastOrders.length === 0 ? (
            <EmptyLine>No past orders yet.</EmptyLine>
          ) : (
            <>
              {mobileCards(pastOrders, false)}
              <div className="hidden md:block">
                <DashboardTable
                  variant="list"
                  gridTemplateColumns={PAST_ORDERS_GRID}
                  columns={[
                    { key: "image",   header: ""        },
                    { key: "product", header: "Product" },
                    { key: "date",    header: "Date & Time" },
                    { key: "payment", header: "Revenue" },
                    { key: "action",  header: ""        },
                  ]}
                  rows={pastOrders}
                  getRowKey={(o) => o.id}
                  hoverable
                  scrollable={false}
                  onRowClick={(o: SupplierOrder) => openOrder(o.id)}
                  renderCell={(o: SupplierOrder, key) => {
                    if (key === "image") {
                      return (
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-zinc-800">
                          {o.productImage ? (
                            <img src={o.productImage} alt={o.productName} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-zinc-400 text-[11px] font-bold">3D</div>
                          )}
                        </div>
                      );
                    }
                    if (key === "product") {
                      return <span className="truncate text-[clamp(12px,1vw,14px)] font-semibold text-zinc-100">{o.productName}</span>;
                    }
                    if (key === "date") {
                      return (
                        <span className="text-[11px] text-zinc-300">
                          {new Date(o.date).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}
                          {" "}
                          {new Date(o.date).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      );
                    }
                    if (key === "payment") {
                      return <span className="text-[clamp(12px,1vw,14px)] font-semibold text-green-500">${o.payment.toFixed(2)}</span>;
                    }
                    if (key === "action") {
                      return (
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); openOrder(o.id); }}
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-green-500/10 hover:text-green-500"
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
      <ActionBar notice={notice} />
    </DashboardLayout>
  );
}
