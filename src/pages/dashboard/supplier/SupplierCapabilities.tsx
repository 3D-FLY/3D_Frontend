import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import DashboardLayout from "../../../features/dashboard/DashboardLayout.js";
import ActionButton from "../../../features/dashboard/components/ActionButton.js";
import DashboardCard from "../../../features/dashboard/components/DashboardCard.js";
import DashboardPage, { DashboardPageTitle } from "../../../features/dashboard/components/DashboardPage.js";
import FormActions, { SaveButton } from "../../../features/dashboard/components/FormActions.js";
import { FieldError } from "../../../features/dashboard/components/FormField.js";
import { useDashboardForm, type FormErrors } from "../../../features/dashboard/useDashboardForm.js";
import { createRecord } from "../../../data/mockSettings.js";
import { mockCapabilities } from "./mockSupplier.js";
import { MENU_ITEM_FOCUS, useMenu } from "../../../features/dashboard/useMenu.js";
import { useMotionPresets } from "../../../features/dashboard/motion.js";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// Material options per technology
const TECH_MATERIALS: Record<string, string[]> = {
  FDM: ["PLA", "ABS", "PETG", "TPU", "ASA"],
  SLS: ["Nylon", "TPU", "ASA"],
  SLA: ["Standard Resin", "ABS-like Resin", "Flexible Resin"],
};

const PRINTER_BRANDS = [
  "Creality",
  "Bambu Lab",
  "Prusa",
  "Formlabs",
  "Ultimaker",
  "Stratasys",
  "Raise3D",
  "Anycubic",
  "Snapmaker",
  "Other",
];

interface PrinterEntry {
  id: string;
  brand: string;
  customBrand: string; // used when brand === "Other"
  model: string;
  count: number;
}

interface Capabilities {
  isActive: boolean;
  workingFrom: string;
  workingTo: string;
  activeDays: string[];
  technologies: string[];
  printers: PrinterEntry[];
  /** Per technology. */
  materialsByTech: Record<string, string[]>;
  /** Per technology, then per material. */
  colorsByTechMaterial: Record<string, Record<string, string[]>>;
}

const capabilities = createRecord<Capabilities>({
  isActive: mockCapabilities.isActive,
  workingFrom: mockCapabilities.workingHours.from,
  workingTo: mockCapabilities.workingHours.to,
  activeDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
  technologies: mockCapabilities.technologies,
  printers: [{ id: "p1", brand: "", customBrand: "", model: "", count: 1 }],
  materialsByTech: {
    FDM: mockCapabilities.materials.filter((m) => (TECH_MATERIALS.FDM ?? []).includes(m)),
    SLS: [],
    SLA: [],
  },
  colorsByTechMaterial: {
    FDM: { PLA: mockCapabilities.colors, ABS: [], PETG: [], TPU: [], ASA: [] },
    SLS: { Nylon: [], TPU: [], ASA: [] },
    SLA: { "Standard Resin": [], "ABS-like Resin": [], "Flexible Resin": [] },
  },
});

/** A printer row nobody has filled in yet. It is not a mistake. */
function isBlankPrinter(p: PrinterEntry): boolean {
  return !p.brand && !p.model.trim() && p.count === 1;
}

function validateCapabilities(v: Capabilities): FormErrors {
  const errors: FormErrors = {
    workingFrom: v.workingFrom ? undefined : "Choose a time",
    workingTo: v.workingTo ? undefined : "Choose a time",
  };
  for (const p of v.printers) {
    if (isBlankPrinter(p)) continue;
    if (!p.brand) errors[`${p.id}-brand`] = "Choose a brand";
    if (p.brand === "Other" && !p.customBrand.trim()) errors[`${p.id}-custom`] = "Enter the brand name";
    if (!p.model.trim()) errors[`${p.id}-model`] = "Enter the printer model";
  }
  return errors;
}

/** Adds or removes an item and keeps the order of `all`, so undoing a tap by hand leaves no change to save. */
function toggleIn(all: string[], selected: string[], item: string): string[] {
  return all.filter((x) => (x === item ? !selected.includes(x) : selected.includes(x)));
}

function PrinterBrandSelect({
  value,
  error,
  onChange,
}: {
  value: string;
  error?: string | undefined;
  onChange: (brand: string) => void;
}) {
  const presets = useMotionPresets();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ top: 0, left: 0, width: 0 });

  useMenu({ open, onClose: () => setOpen(false), triggerRef, menuRef });

  const placeMenu = () => {
    const el = triggerRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setPos({ top: r.bottom + 6, left: r.left, width: r.width });
  };

  useEffect(() => {
    if (!open) return;
    placeMenu();
    function onPointer(e: MouseEvent) {
      const t = e.target as Node;
      if (triggerRef.current?.contains(t) || menuRef.current?.contains(t)) return;
      setOpen(false);
    }
    document.addEventListener("mousedown", onPointer);
    window.addEventListener("scroll", placeMenu, true);
    window.addEventListener("resize", placeMenu);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      window.removeEventListener("scroll", placeMenu, true);
      window.removeEventListener("resize", placeMenu);
    };
  }, [open]);

  return (
    <div className="relative w-fit">
      <span
        aria-hidden
        className="invisible block whitespace-nowrap rounded-md border border-transparent px-3 py-2 pr-12 text-sm uppercase max-md:min-h-11 max-md:text-base"
      >
        Select printer brand
      </span>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={value ? `Printer brand, ${value}` : undefined}
        aria-invalid={Boolean(error)}
        onClick={() => setOpen((o) => !o)}
        className={`absolute inset-0 flex h-full w-full items-center rounded-md border bg-dark px-3 py-2 pr-10 text-left text-sm max-md:text-base outline-none transition-colors ${
          open ? "border-green-500" : error ? "border-red-400/60" : "border-white/10 hover:border-white/20"
        } ${value ? "text-white" : "text-zinc-400 uppercase"}`}
      >
        {value || "Select printer brand"}
      </button>
      <span
        aria-hidden
        className={`pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-zinc-400 transition-transform duration-200 ${
          open ? "rotate-180" : ""
        }`}
      >
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path
            d="M2.5 4.5L6 8L9.5 4.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>

      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div
              ref={menuRef}
              role="listbox"
              aria-label="Printer brand"
              {...presets.menu}
              style={{ top: pos.top, left: pos.left, minWidth: pos.width }}
              className="fixed z-[200] origin-top overflow-hidden rounded-xl border border-white/10 bg-[rgba(10,18,12,0.97)] py-1.5 shadow-xl backdrop-blur-md"
            >
              {PRINTER_BRANDS.map((b) => {
                const selected = b === value;
                return (
                  <button
                    key={b}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    tabIndex={-1}
                    onClick={() => {
                      onChange(b);
                      setOpen(false);
                    }}
                    className={`${MENU_ITEM_FOCUS} flex w-full items-center px-3.5 py-2 max-md:min-h-11 text-left text-sm transition-colors hover:bg-white/[0.06] ${
                      selected ? "text-green-500" : "text-white/80 hover:text-white"
                    }`}
                  >
                    {b}
                    {selected && <span aria-hidden className="ml-auto text-[11px]">✓</span>}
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

function ColorSwatch({ color, onRemove }: { color: string; onRemove: () => void }) {
  return (
    <div className="group relative">
      <span
        className="inline-block h-7 w-7 max-md:h-9 max-md:w-9 rounded-full border border-white/20"
        style={{ backgroundColor: color }}
        title={color}
      />
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove color ${color}`}
        className="absolute -right-1 -top-1 hidden h-4 w-4 max-md:-right-2 max-md:-top-2 max-md:flex max-md:h-5 max-md:w-5 max-md:text-[11px] max-md:after:absolute max-md:after:-inset-3 items-center justify-center rounded-full border border-white/20 bg-dark text-[11px] text-white group-hover:flex"
      >
        ×
      </button>
    </div>
  );
}

export default function SupplierCapabilities() {
  const presets = useMotionPresets();
  const form = useDashboardForm({
    initial: capabilities.get(),
    validate: validateCapabilities,
    onSave: capabilities.save,
  });
  const { isActive, workingFrom, workingTo, activeDays, technologies, printers, materialsByTech, colorsByTechMaterial } =
    form.values;
  const { errors } = form;

  // Which tech tab is open in the card
  const [activeTechTab, setActiveTechTab] = useState<string>("FDM");

  // Color picker per material
  const [pendingColors, setPendingColors] = useState<Record<string, string>>({});
  const [showColorPicker, setShowColorPicker] = useState<Record<string, boolean>>({});

  const update = (change: (prev: Capabilities) => Partial<Capabilities>) =>
    form.setValues((prev) => ({ ...prev, ...change(prev) }));

  const toggleTech = (opt: string) =>
    update((v) => ({ technologies: toggleIn(Object.keys(TECH_MATERIALS), v.technologies, opt) }));
  const toggleDay = (day: string) => update((v) => ({ activeDays: toggleIn(DAYS, v.activeDays, day) }));

  const toggleMaterialForTech = (tech: string, mat: string) =>
    update((v) => ({
      materialsByTech: {
        ...v.materialsByTech,
        [tech]: toggleIn(TECH_MATERIALS[tech] ?? [], v.materialsByTech[tech] ?? [], mat),
      },
    }));

  const updateColors = (tech: string, mat: string, change: (colors: string[]) => string[]) =>
    update((v) => {
      const techColors = v.colorsByTechMaterial[tech] ?? {};
      return {
        colorsByTechMaterial: {
          ...v.colorsByTechMaterial,
          [tech]: { ...techColors, [mat]: change(techColors[mat] ?? []) },
        },
      };
    });

  const addColorToMaterial = (tech: string, mat: string) => {
    const color = pendingColors[`${tech}-${mat}`] ?? "#5ac422";
    updateColors(tech, mat, (colors) => (colors.includes(color) ? colors : [...colors, color]));
    setShowColorPicker((prev) => ({ ...prev, [`${tech}-${mat}`]: false }));
  };

  const removeColorFromMaterial = (tech: string, mat: string, color: string) =>
    updateColors(tech, mat, (colors) => colors.filter((c) => c !== color));

  const addPrinter = () =>
    update((v) => ({
      printers: [...v.printers, { id: `p_${Date.now()}`, brand: "", customBrand: "", model: "", count: 1 }],
    }));

  const removePrinter = (id: string) => update((v) => ({ printers: v.printers.filter((p) => p.id !== id) }));

  const updatePrinter = (id: string, patch: Partial<PrinterEntry>) =>
    update((v) => ({ printers: v.printers.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));

  return (
    <DashboardLayout role="supplier">
      <DashboardPage header={<DashboardPageTitle className="md:uppercase">Capabilities</DashboardPageTitle>}>
        <DashboardCard title="AVAILABILITY" autoHeight withBackground={false}>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-4">

            {/* Left: Status toggle — 1/3 */}
            <div className="flex flex-col gap-3 md:border-r md:border-white/10 md:pr-12">
              <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-green-500">
                Current Status
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  role="switch"
                  aria-checked={isActive}
                  aria-label="Available"
                  onClick={() => form.set("isActive")(!isActive)}
                  className={`relative inline-flex h-6 w-11 max-md:after:absolute max-md:after:-inset-3 flex-shrink-0 cursor-pointer rounded-full border-2 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    isActive ? "border-green-500 bg-green-500" : "border-zinc-500 bg-zinc-700/60"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform duration-200 ${
                      isActive ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
                <span className={`text-[13px] font-semibold transition-colors ${isActive ? "text-green-500" : "text-zinc-400"}`}>
                  {isActive ? "Available" : "Unavailable"}
                </span>
              </div>
            </div>

            {/* Right: Working days + hours — 2/3 */}
            <div className="flex flex-col gap-6 md:col-span-3 md:pl-12">
              <div className="flex flex-col gap-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-green-500">
                  Working Days
                </span>
                <div className="flex flex-wrap gap-2">
                  {DAYS.map((day) => {
                    const active = activeDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleDay(day)}
                        aria-pressed={active}
                        className={[
                          "rounded-md border px-4 py-1.5 max-md:min-h-11 text-[12px] font-bold uppercase tracking-wide transition-colors",
                          active
                            ? "border-green-500/40 bg-green-500/15 text-green-500"
                            : "border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/20 hover:text-white/85",
                        ].join(" ")}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-green-500">
                  Working Hours
                </span>
                <div className="flex max-w-xs items-center gap-3">
                  <div className="flex flex-1 flex-col gap-1">
                    <span className="text-[11px] uppercase tracking-wider text-zinc-400">From</span>
                    <input
                      type="time"
                      value={workingFrom}
                      onChange={(e) => form.set("workingFrom")(e.target.value)}
                      aria-label="From"
                      aria-invalid={Boolean(errors.workingFrom)}
                      className={`rounded-md border bg-dark px-3 py-2 text-sm text-white outline-none transition-colors focus:border-green-500 max-md:min-h-11 max-md:text-base max-md:[color-scheme:dark] ${errors.workingFrom ? "border-red-400/60" : "border-white/10"}`}
                    />
                    <FieldError message={errors.workingFrom} />
                  </div>
                  <span className="mt-5 text-zinc-400">—</span>
                  <div className="flex flex-1 flex-col gap-1">
                    <span className="text-[11px] uppercase tracking-wider text-zinc-400">To</span>
                    <input
                      type="time"
                      value={workingTo}
                      onChange={(e) => form.set("workingTo")(e.target.value)}
                      aria-label="To"
                      aria-invalid={Boolean(errors.workingTo)}
                      className={`rounded-md border bg-dark px-3 py-2 text-sm text-white outline-none transition-colors focus:border-green-500 max-md:min-h-11 max-md:text-base max-md:[color-scheme:dark] ${errors.workingTo ? "border-red-400/60" : "border-white/10"}`}
                    />
                    <FieldError message={errors.workingTo} />
                  </div>
                </div>
              </div>
            </div>

          </div>
        </DashboardCard>

        <DashboardCard title="TECHNOLOGIES, MATERIALS & COLORS" autoHeight withBackground={false}>
          <div className="flex flex-col gap-5">

            {/* Technology multi-select */}
            <div className="flex flex-col gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-green-500">
                Technologies
              </span>
              <div className="flex flex-wrap gap-2">
                {Object.keys(TECH_MATERIALS).map((tech) => {
                  const active = technologies.includes(tech);
                  return (
                    <button
                      key={tech}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        toggleTech(tech);
                        if (!active) setActiveTechTab(tech);
                        else if (activeTechTab === tech) {
                          const remaining = technologies.filter((t) => t !== tech);
                          if (remaining[0]) setActiveTechTab(remaining[0]);
                        }
                      }}
                      className={[
                        "rounded-md border px-4 py-1.5 max-md:min-h-11 text-[12px] font-bold uppercase tracking-wide transition-colors",
                        active
                          ? "border-green-500/40 bg-green-500/15 text-green-500"
                          : "border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/20 hover:text-white/85",
                      ].join(" ")}
                    >
                      {tech}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tabs for selected technologies */}
            {technologies.length > 0 && (
              <div className="flex flex-col gap-4">
                {/* Tab bar */}
                <div className="flex gap-1 border-b border-white/10">
                  {technologies.map((tech) => (
                    <button
                      key={tech}
                      type="button"
                      onClick={() => setActiveTechTab(tech)}
                      className={[
                        "px-4 py-2 max-md:min-h-11 text-[12px] font-bold uppercase tracking-wide transition-colors border-b-2 -mb-px",
                        activeTechTab === tech
                          ? "border-green-500 text-green-500"
                          : "border-transparent text-zinc-400 hover:text-white/85",
                      ].join(" ")}
                    >
                      {tech}
                    </button>
                  ))}
                </div>

                {/* Tab content */}
                <div className="flex flex-col gap-4">
                  <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-green-500">
                    Materials for {activeTechTab}
                  </span>

                  {/* Material options */}
                  <div className="flex flex-wrap gap-2">
                    {(TECH_MATERIALS[activeTechTab] ?? []).map((mat) => {
                      const active = (materialsByTech[activeTechTab] ?? []).includes(mat);
                      return (
                        <button
                          key={mat}
                          type="button"
                          onClick={() => toggleMaterialForTech(activeTechTab, mat)}
                          aria-pressed={active}
                          className={[
                            "rounded-md border px-4 py-1.5 max-md:min-h-11 text-[12px] font-bold uppercase tracking-wide transition-colors",
                            active
                              ? "border-green-500/40 bg-green-500/15 text-green-500"
                              : "border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/20 hover:text-white/85",
                          ].join(" ")}
                        >
                          {mat}
                        </button>
                      );
                    })}
                  </div>

                  {/* Colors per selected material */}
                  {(materialsByTech[activeTechTab] ?? []).length > 0 && (
                    <div className="flex flex-col gap-3 mt-2">
                      <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-green-500">
                        Colors in Stock
                      </span>
                      {(materialsByTech[activeTechTab] ?? []).map((mat) => {
                        const matColors = colorsByTechMaterial[activeTechTab]?.[mat] ?? [];
                        const pickerKey = `${activeTechTab}-${mat}`;
                        return (
                          <div key={mat} className="flex flex-col gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3">
                            <span className="text-[11px] font-semibold text-white/60">{mat}</span>
                            <div className="flex flex-wrap items-center gap-2 max-md:gap-4">
                              {matColors.map((c) => (
                                <ColorSwatch
                                  key={c}
                                  color={c}
                                  onRemove={() => removeColorFromMaterial(activeTechTab, mat, c)}
                                />
                              ))}
                              <button
                                type="button"
                                onClick={() => setShowColorPicker((prev) => ({ ...prev, [pickerKey]: true }))}
                                aria-label={`Add a color to ${mat}`}
                                className="flex h-7 w-7 max-md:h-11 max-md:w-11 items-center justify-center rounded-full border border-white/20 text-zinc-400 max-md:text-zinc-300 transition-colors hover:border-green-500/40 hover:text-green-500"
                              >
                                +
                              </button>
                            </div>

                            {/* Color picker confirmation */}
                            <AnimatePresence>
                              {showColorPicker[pickerKey] && (
                                <motion.div
                                  {...presets.row}
                                >
                                  <div className="mt-1 flex items-center gap-3 max-md:flex-wrap rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
                                    <input
                                      type="color"
                                      value={pendingColors[pickerKey] ?? "#5ac422"}
                                      onChange={(e) => setPendingColors((prev) => ({ ...prev, [pickerKey]: e.target.value }))}
                                      aria-label="Color"
                                      className="h-8 w-8 max-md:h-11 max-md:w-11 shrink-0 cursor-pointer rounded-full border border-white/20 bg-transparent p-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-none [&::-webkit-color-swatch-wrapper]:rounded-full [&::-webkit-color-swatch-wrapper]:p-0"
                                    />
                                    <span className="text-sm font-mono text-white/60">
                                      {pendingColors[pickerKey] ?? "#5ac422"}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => addColorToMaterial(activeTechTab, mat)}
                                      className="ml-auto rounded-md border border-green-500/30 bg-green-500/15 px-3 py-1.5 max-md:min-h-11 max-md:px-4 text-[12px] font-bold text-green-500 transition-colors hover:bg-green-500/25"
                                    >
                                      Add
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setShowColorPicker((prev) => ({ ...prev, [pickerKey]: false }))}
                                      className="rounded-md border border-white/10 px-3 py-1.5 max-md:min-h-11 max-md:px-4 text-[12px] font-bold text-zinc-400 transition-colors hover:text-white"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </DashboardCard>

        <DashboardCard title="PRINTERS" autoHeight withBackground={false}>
          <div className="flex flex-col">

            {/* Printer list */}
            <AnimatePresence initial={false}>
              {printers.map((printer) => (
                <motion.div
                  key={printer.id}
                  {...presets.row}
                >
                  <div className="pb-4">
                  <div className="flex flex-wrap items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3">
                <div>
                <PrinterBrandSelect
                  value={printer.brand}
                  error={errors[`${printer.id}-brand`]}
                  onChange={(brand) => updatePrinter(printer.id, { brand, customBrand: "" })}
                />
                <FieldError message={errors[`${printer.id}-brand`]} />
                </div>

                {/* Custom brand input — only when "Other" is selected */}
                <AnimatePresence initial={false}>
                  {printer.brand === "Other" && (
                    <motion.div
                      key="custom-brand"
                      {...presets.fade}
                      className="max-w-[180px]"
                    >
                      <input
                        type="text"
                        value={printer.customBrand}
                        onChange={(e) => updatePrinter(printer.id, { customBrand: e.target.value })}
                        placeholder="Brand name..."
                        aria-label="Brand name"
                        aria-invalid={Boolean(errors[`${printer.id}-custom`])}
                        className={`rounded-md border bg-dark px-3 py-2 text-sm text-white outline-none transition-colors focus:border-green-500 placeholder:text-zinc-400 min-w-[140px] max-md:min-h-11 max-md:text-base max-md:w-full ${errors[`${printer.id}-custom`] ? "border-red-400/60" : "border-white/10"}`}
                      />
                      <FieldError message={errors[`${printer.id}-custom`]} />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Model input */}
                <div className="flex min-w-[160px] flex-1 flex-col">
                <input
                  type="text"
                  value={printer.model}
                  onChange={(e) => updatePrinter(printer.id, { model: e.target.value })}
                  placeholder="printer model"
                  aria-label="Printer model"
                  aria-invalid={Boolean(errors[`${printer.id}-model`])}
                  className={`w-full rounded-md border bg-dark px-3 py-2 text-sm text-white outline-none transition-colors focus:border-green-500 placeholder:text-zinc-400 placeholder:uppercase max-md:min-h-11 max-md:text-base ${errors[`${printer.id}-model`] ? "border-red-400/60" : "border-white/10"}`}
                />
                <FieldError message={errors[`${printer.id}-model`]} />
                </div>

                {/* Count stepper */}
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => updatePrinter(printer.id, { count: Math.max(1, printer.count - 1) })}
                    aria-label="One printer less"
                    className="flex h-8 w-8 max-md:h-11 max-md:w-11 items-center justify-center rounded-md border border-white/10 text-white/50 hover:border-white/30 hover:text-white transition-colors"
                  >
                    −
                  </button>
                  <span className="w-8 text-center text-sm font-semibold text-white">
                    {printer.count}
                  </span>
                  <button
                    type="button"
                    onClick={() => updatePrinter(printer.id, { count: printer.count + 1 })}
                    aria-label="One more printer"
                    className="flex h-8 w-8 max-md:h-11 max-md:w-11 items-center justify-center rounded-md border border-white/10 text-white/50 hover:border-white/30 hover:text-white transition-colors"
                  >
                    +
                  </button>
                </div>

                {/* Remove button */}
                <button
                  type="button"
                  onClick={() => removePrinter(printer.id)}
                  className="flex h-8 w-8 max-md:h-11 max-md:w-11 items-center justify-center rounded-md text-zinc-400 hover:bg-red-400/10 hover:text-red-400 transition-colors"
                  title="Remove printer"
                  aria-label="Remove printer"
                >
                  🗑
                </button>
                  </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Add printer button */}
            <ActionButton
              onClick={addPrinter} className="w-full"
            >
              + Add Printer
            </ActionButton>

          </div>
        </DashboardCard>

        <div className="flex items-center justify-end gap-3 max-md:hidden">
          <SaveButton form={form} />
        </div>
      </DashboardPage>
      <FormActions form={form} />
    </DashboardLayout>
  );
}
