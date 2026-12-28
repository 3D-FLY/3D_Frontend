/** A value that pages read and save. Kept in memory until a server is connected, so a reload brings the first value back. */
export interface SavedRecord<T> {
  get: () => T;
  save: (next: T) => void;
}

export function createRecord<T>(initial: T): SavedRecord<T> {
  let current = initial;
  return {
    get: () => current,
    save: (next) => {
      current = next;
    },
  };
}

export const sellerSettings = createRecord({
  /** Data URL of the chosen picture. */
  photo: null as string | null,
  storeName: "Raz3DPrints",
  street: "14 Dizengoff St",
  postalCode: "6423215",
  country: "Israel",
  email: "raz@3dfly.com",
  phone: "+972-50-0000000",
});

export const supplierSettings = createRecord({
  photo: null as string | null,
  companyName: "PrintLab Berlin",
  street: "Alexanderplatz 1",
  postalCode: "10178",
  country: "Germany",
  email: "david@printlab.io",
  phone: "+49-30-0000000",
});

export const adminSettings = createRecord({
  photo: null as string | null,
  name: "Raz Malka",
  email: "raz@3dfly.io",
  phone: "+972-50-0000000",
  platformName: "3D Fly",
  currency: "USD",
  language: "English",
});

/** Admin Settings lists that apply at once, without Save. */
export const adminUsers = createRecord([
  { id: 1, name: "Raz Malka", email: "raz@3dfly.io", role: "Super Admin" },
  { id: 2, name: "Rotem", email: "rotem@3dfly.io", role: "Admin" },
]);

export const adminNotificationToggles = createRecord<Record<string, boolean>>({
  new_order: true,
  supplier_rejected: true,
  issue_opened: true,
  order_delayed: true,
  new_store: true,
});
