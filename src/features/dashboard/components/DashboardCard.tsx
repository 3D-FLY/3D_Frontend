import { type ReactNode } from "react";
import { Link } from "react-router-dom";
import SectionLoader from "../../../components/ui/SectionLoader.js";

interface DashboardCardProps {
  title: string;
  children: ReactNode;
  withBackground?: boolean;
  className?: string;
  autoHeight?: boolean;
  fill?: boolean;
  headerAction?: ReactNode;
  viewAllTo?: string;
  titleSize?: string;
  clipContent?: boolean;
  /** @deprecated Has no effect: the page entrance finds the order by itself. Kept for the Add Product form. */
  index?: number;
  loading?: boolean;
  /** Below md: no glass surface, border or divider; the title becomes a plain heading and children sit on the page background. */
  bareOnMobile?: boolean;
}

export default function DashboardCard({
  title,
  children,
  withBackground = true,
  className = "",
  autoHeight = false,
  fill = false,
  headerAction,
  viewAllTo,
  titleSize,
  clipContent = false,
  loading = false,
  bareOnMobile = false,
}: DashboardCardProps) {
  return (
    <div
      // Without its glass, the items inside enter one by one instead of the card.
      data-enter={bareOnMobile ? "md" : ""}
      className={`relative w-full rounded-2xl overflow-visible flex flex-col border border-white/10 bg-[rgba(149,149,149,0.1)] backdrop-blur-[12px] ${
        bareOnMobile ? "max-md:border-transparent max-md:bg-transparent max-md:backdrop-blur-none " : ""
      }${
        autoHeight && !fill
          ? ""
          : fill
            ? "flex-1 min-h-0"
            : "h-[clamp(170px,20vw,300px)]"
      } ${className}`}
    >
      {/* Header */}
      <div className={`px-6 pt-6 pb-0 shrink-0 flex items-center justify-between gap-2 ${bareOnMobile ? "max-md:px-1 max-md:pt-0" : ""}`}>
        <h2
          className={`${
            titleSize ?? "text-[clamp(16px,1.6vw,24px)]"
          } font-semibold uppercase tracking-[0.1em] text-zinc-100 not-italic m-0`}
        >
          {title}
        </h2>
        {viewAllTo ? (
          <Link
            to={viewAllTo}
            aria-label={`View All ${title}`}
            className="relative shrink-0 max-md:after:absolute max-md:after:-inset-x-2 max-md:after:-inset-y-3.5 text-[11px] font-bold uppercase tracking-wide text-zinc-200 hover:text-white transition-colors"
          >
            View All →
          </Link>
        ) : (
          headerAction && <div className="shrink-0">{headerAction}</div>
        )}
      </div>

      {/* Divider */}
      <div className={`h-px bg-white/10 mx-0 mt-4 mb-0 shrink-0 ${bareOnMobile ? "max-md:hidden" : ""}`} />

      {/* Content area */}
      <div
        className={`relative z-10 w-full ${
          withBackground || clipContent ? "overflow-hidden " : ""
        }${
          fill || !autoHeight ? "h-full flex min-h-0 flex-1 flex-col" : ""
        }`}
      >
        <div
          className={`relative z-10 w-full px-6 py-6 ${
            bareOnMobile ? "max-md:px-0 max-md:py-4 " : ""
          }${
            fill
              ? "flex min-h-0 flex-1 flex-col"
              : autoHeight
                ? ""
                : "flex min-h-0 flex-1 flex-col justify-center"
          }`}
        >
          <SectionLoader loading={loading} minHeight={180}>
            {children}
          </SectionLoader>
        </div>
      </div>
    </div>
  );
}
