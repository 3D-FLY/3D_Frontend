import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import DashboardLayout from "../DashboardLayout.js";
import type { SidebarRole } from "./Sidebar.js";

interface NotFoundProps {
  role: SidebarRole;
  /** What the address points to, e.g. "Order". */
  item: string;
  backTo: string;
  backLabel: string;
}

/** Whole page for an address with nothing behind it. */
export default function NotFound({ role, item, backTo, backLabel }: NotFoundProps) {
  return (
    <DashboardLayout role={role}>
      <div className="flex flex-col items-center justify-center gap-4 py-24">
        <h1 className="text-sm font-normal not-italic text-zinc-400 outline-none">{item} not found.</h1>
        <Link to={backTo} className="flex items-center gap-2 text-sm text-green-500 hover:underline max-md:min-h-11">
          <ArrowLeft size={15} aria-hidden /> {backLabel}
        </Link>
      </div>
    </DashboardLayout>
  );
}
