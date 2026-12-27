import DashboardLayout from "../../../features/dashboard/DashboardLayout.js";
import DashboardCard from "../../../features/dashboard/components/DashboardCard.js";
import DashboardPage from "../../../features/dashboard/components/DashboardPage.js";

export default function StoreDetailPage() {
  return (
    <DashboardLayout role="admin">
      <DashboardPage title="Store Detail">
        <DashboardCard title="Store Detail" autoHeight>
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <span className="text-[32px] font-extrabold uppercase italic tracking-widest text-zinc-400 select-none">
              Coming Soon
            </span>
            <span className="text-sm text-zinc-400">This section is under construction.</span>
          </div>
        </DashboardCard>
      </DashboardPage>
    </DashboardLayout>
  );
}
