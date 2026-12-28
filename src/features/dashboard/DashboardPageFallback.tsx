import { useLocation } from "react-router-dom";
import DashboardLayout from "./DashboardLayout.js";
import type { SidebarRole } from "./components/Sidebar.js";

/** Suspense fallback of every dashboard route: only the bars. The layout adds the loader when it takes long. */
export default function DashboardPageFallback() {
  const segment = useLocation().pathname.split("/")[2];
  const role: SidebarRole = segment === "admin" || segment === "supplier" ? segment : "seller";
  return <DashboardLayout role={role}>{false}</DashboardLayout>;
}
