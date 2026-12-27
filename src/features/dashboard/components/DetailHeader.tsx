import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useListAddress } from "../useOpenFromList.js";
import { DashboardPageTitle } from "./DashboardPage.js";
import OrderStatusPill from "./OrderStatusPill.js";
import type { OrderStatusKey } from "../../../constants/orderStatusConfig.js";

interface DetailHeaderProps {
  title: string;
  backTo: string;
  backLabel: string;
  status?: OrderStatusKey;
  /** Shown in place of an order status, e.g. an ActiveBadge. */
  badge?: ReactNode;
  /** Extra control on the right, e.g. an ActionMenu. */
  action?: ReactNode;
}

/** Header of every detail page: Back, title, and the order status when there is one (under the title on phones, so the order number never gets cut). */
export default function DetailHeader({ title, backTo, backLabel, status, badge, action }: DetailHeaderProps) {
  const navigate = useNavigate();
  const backAddress = useListAddress(backTo);
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex min-w-0 items-center gap-4">
        <button
          type="button"
          onClick={() => navigate(backAddress)}
          aria-label={backLabel}
          title={backLabel}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition-colors hover:border-white/30 hover:text-white max-md:h-11 max-md:w-11"
        >
          <ArrowLeft size={18} />
        </button>
        <div className="min-w-0">
          <DashboardPageTitle className="break-words md:truncate">{title}</DashboardPageTitle>
          {(status || badge) && (
            <div className="flex items-center gap-2 md:hidden">
              {status && <OrderStatusPill status={status} />}
              {badge}
            </div>
          )}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        {status && (
          <div className="hidden md:block">
            <OrderStatusPill status={status} size="lg" />
          </div>
        )}
        {badge && <div className="hidden items-center gap-2 md:flex">{badge}</div>}
        {action}
      </div>
    </div>
  );
}
