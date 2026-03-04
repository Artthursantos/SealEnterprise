"use client";

import { useEffect, useState } from "react";
import { X, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { fetchSuppliers } from "@/services/products.service";
import type { Supplier } from "@/types/supplier";


const BRANDS = ["Apple", "Samsung", "Google"];
const MODELS = [
  "iPhone 15 Pro Max",
  "iPhone 15 Pro",
  "iPhone 15",
  "iPhone 14 Pro",
  "iPhone 14",
  "iPhone 13",
];
const STORAGES = ["64GB", "128GB", "256GB", "512GB", "1TB"];

export interface FilterState {
  brands: string[];
  models: string[];
  storages: string[];
  supplierIds: string[];
  priceMin: number;
  priceMax: number;
}

interface FilterBottomSheetProps {
  open: boolean;
  onClose: () => void;
  filters: FilterState;
  onApply: (f: FilterState) => void;
  resultCount: number;
}

function toggle<T>(arr: T[], item: T): T[] {
  return arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];
}

export default function FilterBottomSheet({
  open,
  onClose,
  filters,
  onApply,
  resultCount,
}: FilterBottomSheetProps) {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);

  useEffect(() => {
    fetchSuppliers({ limit: 50 })
      .then((res) => setSuppliers(res.suppliers))
      .catch(() => { });
  }, []);

  if (!open) return null;

  function reset() {
    onApply({ brands: [], models: [], storages: [], supplierIds: [], priceMin: 0, priceMax: 99999 });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      {/* Sheet */}
      <div className="relative w-full max-w-md mx-auto bg-white dark:bg-slate-900 rounded-t-3xl overflow-hidden flex flex-col max-h-[90dvh]">
        {/* Handle */}
        <div className="flex h-5 w-full items-center justify-center pt-2">
          <div className="h-1.5 w-12 rounded-full bg-slate-200 dark:bg-slate-700" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800">
          <button onClick={onClose} className="p-1">
            <X className="w-5 h-5 text-slate-600 dark:text-slate-400" />
          </button>
          <h2 className="text-base font-bold">Filtros</h2>
          <button onClick={reset} className="text-brand-primary text-sm font-semibold">
            Resetar
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-4 pb-32 pt-4 no-scrollbar space-y-8">
          {/* Marca */}
          <section>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Marca</h3>
            <div className="flex gap-2 flex-wrap">
              {BRANDS.map((brand) => {
                const active = filters.brands.includes(brand);
                return (
                  <button
                    key={brand}
                    onClick={() => onApply({ ...filters, brands: toggle(filters.brands, brand) })}
                    className={cn(
                      "flex h-10 items-center gap-1.5 rounded-full border px-5 text-sm font-bold transition-all",
                      active
                        ? "border-2 border-brand-primary bg-brand-primary/5 text-brand-primary"
                        : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                    )}
                  >
                    {brand}
                    {active && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Modelo */}
          <section>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Modelo iPhone</h3>
            <div className="flex flex-wrap gap-2">
              {MODELS.map((model) => {
                const active = filters.models.includes(model);
                return (
                  <button
                    key={model}
                    onClick={() => onApply({ ...filters, models: toggle(filters.models, model) })}
                    className={cn(
                      "px-4 py-2 rounded-full border text-sm font-semibold transition-all",
                      active
                        ? "border-brand-primary bg-brand-primary text-white"
                        : "border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                    )}
                  >
                    {model}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Capacidade */}
          <section>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Capacidade</h3>
            <div className="grid grid-cols-5 gap-2">
              {STORAGES.map((s) => {
                const active = filters.storages.includes(s);
                const [num, unit] = s.match(/^(\d+)(.+)$/)?.slice(1) ?? [s, ""];
                return (
                  <button
                    key={s}
                    onClick={() => onApply({ ...filters, storages: toggle(filters.storages, s) })}
                    className={cn(
                      "h-12 flex flex-col items-center justify-center rounded-xl border text-xs font-bold transition-all",
                      active
                        ? "border-2 border-brand-primary bg-brand-primary/5 text-brand-primary"
                        : "border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-400"
                    )}
                  >
                    <span>{num}</span>
                    <span className={cn("text-[9px]", active ? "text-brand-primary/70" : "text-slate-400")}>{unit}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Fornecedor */}
          <section>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Fornecedor</h3>
            <div className="space-y-2">
              {suppliers.map((sup) => {
                const active = filters.supplierIds.includes(sup.id);
                return (
                  <label
                    key={sup.id}
                    className="flex items-center justify-between p-4 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="size-8 rounded-lg flex items-center justify-center text-white text-xs font-black"
                        style={{ backgroundColor: sup.color }}
                      >
                        {sup.initials}
                      </div>
                      <span className="font-semibold text-sm">{sup.name}</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={() =>
                        onApply({ ...filters, supplierIds: toggle(filters.supplierIds, sup.id) })
                      }
                      className="size-5 rounded text-brand-primary focus:ring-brand-primary border-slate-300 accent-brand-primary"
                    />
                  </label>
                );
              })}
            </div>
          </section>
        </div>

        {/* CTA */}
        <div className="absolute bottom-0 inset-x-0 p-4 pb-8 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={onClose}
            className="w-full h-14 bg-brand-primary hover:bg-brand-primary-hover text-white font-bold rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-brand-primary/20 transition-all active:scale-[0.98]"
          >
            Ver {resultCount} resultado{resultCount !== 1 ? "s" : ""}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Desktop sidebar variant (shared filter UI, no fixed positioning) ─────────
export function FilterSidebar({
  filters,
  onApply,
}: {
  filters: FilterState;
  onApply: (f: FilterState) => void;
}) {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);

  useEffect(() => {
    fetchSuppliers({ limit: 50 })
      .then((res) => setSuppliers(res.suppliers))
      .catch(() => { });
  }, []);

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-100 dark:border-slate-800 flex-shrink-0">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">Filtros</h2>
        <button
          onClick={() =>
            onApply({ brands: [], models: [], storages: [], supplierIds: [], priceMin: 0, priceMax: 99999 })
          }
          className="text-xs text-brand-primary font-semibold hover:underline"
        >
          Resetar
        </button>
      </div>

      {/* Scrollable sections */}
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-7 no-scrollbar">
        {/* Marca */}
        <section>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Marca</h3>
          <div className="flex gap-2 flex-wrap">
            {BRANDS.map((brand) => {
              const active = filters.brands.includes(brand);
              return (
                <button
                  key={brand}
                  onClick={() => onApply({ ...filters, brands: toggle(filters.brands, brand) })}
                  className={cn(
                    "flex h-9 items-center gap-1.5 rounded-full border px-4 text-sm font-bold transition-all",
                    active
                      ? "border-2 border-brand-primary bg-brand-primary/5 text-brand-primary"
                      : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                  )}
                >
                  {brand}
                  {active && <Check className="w-3 h-3" strokeWidth={3} />}
                </button>
              );
            })}
          </div>
        </section>

        {/* Capacidade */}
        <section>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Capacidade</h3>
          <div className="grid grid-cols-3 gap-2">
            {STORAGES.map((s) => {
              const active = filters.storages.includes(s);
              const [num, unit] = s.match(/^(\d+)(.+)$/)?.slice(1) ?? [s, ""];
              return (
                <button
                  key={s}
                  onClick={() => onApply({ ...filters, storages: toggle(filters.storages, s) })}
                  className={cn(
                    "h-12 flex flex-col items-center justify-center rounded-xl border text-xs font-bold transition-all",
                    active
                      ? "border-2 border-brand-primary bg-brand-primary/5 text-brand-primary"
                      : "border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-400"
                  )}
                >
                  <span>{num}</span>
                  <span className={cn("text-[9px]", active ? "text-brand-primary/70" : "text-slate-400")}>{unit}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Fornecedor */}
        <section>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Fornecedor</h3>
          <div className="space-y-2">
            {suppliers.map((sup) => {
              const active = filters.supplierIds.includes(sup.id);
              return (
                <label
                  key={sup.id}
                  className="flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className="size-7 rounded-lg flex items-center justify-center text-white text-[10px] font-black"
                      style={{ backgroundColor: sup.color }}
                    >
                      {sup.initials}
                    </div>
                    <span className="font-semibold text-sm">{sup.name.split(" ")[0]}</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() =>
                      onApply({ ...filters, supplierIds: toggle(filters.supplierIds, sup.id) })
                    }
                    className="size-4 rounded text-brand-primary focus:ring-brand-primary border-slate-300 accent-brand-primary"
                  />
                </label>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
