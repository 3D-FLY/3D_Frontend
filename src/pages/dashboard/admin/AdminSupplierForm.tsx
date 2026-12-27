import { useLocation, useNavigate, useParams } from "react-router-dom";
import EntityFormPage, {
  EMPTY_ENTITY_FORM,
  type EntityFormValues,
} from "../../../features/dashboard/components/EntityFormPage.js";
import {
  addAdminSupplier,
  getAdminSupplierById,
  updateAdminSupplier,
} from "./adminSuppliers.js";
import { showNoticeOnNextPage } from "../../../features/dashboard/useNotice.js";
import NotFound from "../../../features/dashboard/components/NotFound.js";

const LIST_PATH = "/dashboard/admin/suppliers";

/** Add (`/suppliers/new`) and edit (`/suppliers/:id/edit`) page for a supplier. */
export default function AdminSupplierForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  // Edit opened from a detail page returns there; otherwise to the list.
  const from = (useLocation().state as { from?: string } | null)?.from;
  const backTo = from ?? LIST_PATH;
  const existing = id ? getAdminSupplierById(id) : undefined;

  if (id && !existing) {
    return <NotFound role="admin" item="Supplier" backTo={LIST_PATH} backLabel="Back to Suppliers" />;
  }

  const handleSubmit = (v: EntityFormValues) => {
    const input = { name: v.name, city: v.city, email: v.email, phone: v.phone, active: v.active };
    if (existing) updateAdminSupplier(existing.id, input);
    else addAdminSupplier(input);
    showNoticeOnNextPage("Supplier saved");
    navigate(backTo, { replace: true });
  };

  return (
    <EntityFormPage
      title={existing ? "Edit Supplier" : "Add Supplier"}
      backTo={backTo}
      backLabel={from ? "Back" : "Back to Suppliers"}
      accentColor="#5ac422"
      namePlaceholder="e.g. PrintHub TLV"
      cityPlaceholder="e.g. Tel Aviv, Israel"
      initial={existing ? { ...EMPTY_ENTITY_FORM, ...existing } : EMPTY_ENTITY_FORM}
      onSubmit={handleSubmit}
    />
  );
}
