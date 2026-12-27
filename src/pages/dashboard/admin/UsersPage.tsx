import { useState, useMemo } from "react";
import { Store } from "lucide-react";
import ActiveBadge from "../../../features/dashboard/components/ActiveBadge.js";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../../features/dashboard/DashboardLayout.js";
import DashboardPage from "../../../features/dashboard/components/DashboardPage.js";
import EntityCard from "../../../features/dashboard/components/EntityCard.js";
import StaggerItem from "../../../features/dashboard/components/StaggerItem.js";
import ListEmpty from "../../../features/dashboard/components/ListEmpty.js";
import { useOpenFromList } from "../../../features/dashboard/useOpenFromList.js";
import AdminUsersHeader from "./AdminUsersHeader.js";
import { getAdminStores, removeAdminStore } from "./adminStores.js";

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function UsersPage() {
  const navigate = useNavigate();
  const open = useOpenFromList();
  const [stores, setStores] = useState(getAdminStores);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!search.trim()) return stores;
    const q = search.toLowerCase();
    return stores.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q),
    );
  }, [stores, search]);

  const handleDelete = (id: string) => {
    removeAdminStore(id);
    setStores(getAdminStores());
  };

  return (
    <DashboardLayout role="admin">
      <DashboardPage
        header={<AdminUsersHeader active="stores" />}
      >
        {/* Search */}
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, city, or email…"
          className="w-full max-md:min-h-11 rounded-md border border-white/10 bg-[rgba(5,10,7,0.7)] px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-green-500 transition-colors"
        />

        {/* Cards grid */}
        {filtered.length === 0 ? (
          <ListEmpty items="stores" search={search} onClear={() => setSearch("")} />
        ) : (
          <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((store, i) => (
              <StaggerItem key={store.id} index={i}>
              <EntityCard
                icon={<Store size={32} color="#5ac422" strokeWidth={1.5} />}
                accentColor="#5ac422"
                name={store.name}
                subtitle={store.city}
                badges={
                  <>
                    <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-zinc-400">
                      {store.plan}
                    </span>
                    <ActiveBadge active={store.active} color="#5ac422" />
                  </>
                }
                onClick={() => open(`/dashboard/admin/users/${store.id}`)}
                onEdit={() => navigate(`/dashboard/admin/users/${store.id}/edit`)}
                onDelete={() => handleDelete(store.id)}
                onNavigate={() => navigate(`/dashboard/admin/users/${store.id}`)}
                navigateLabel="View Detail"
              />
              </StaggerItem>
            ))}
          </div>
        )}
      </DashboardPage>

    </DashboardLayout>
  );
}
