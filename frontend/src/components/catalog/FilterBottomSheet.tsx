"use client";

import { X, Check, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useState } from "react";

/* ── Data ────────────────────────────────────────────────────────────────── */

interface ProductLine {
  key: string;
  label: string;
}

const BRAND_LINES: Record<string, ProductLine[]> = {
  Apple: [
    { key: "iphone", label: "iPhones" },
    { key: "ipad", label: "iPad" },
    { key: "macbook", label: "MacBook" },
    { key: "watch", label: "Watch" },
    { key: "airpods", label: "AirPods" },
    { key: "apple-acc", label: "Acessórios" },
  ],
  Samsung: [
    { key: "galaxy-s", label: "Galaxy S" },
    { key: "galaxy-a", label: "Galaxy A" },
    { key: "galaxy-note", label: "Galaxy Note" },
    { key: "fold", label: "Fold" },
    { key: "flip", label: "Flip" },
  ],
  Motorola: [
    { key: "moto-edge", label: "Moto Edge" },
    { key: "moto-g", label: "Moto G" },
  ],
  Xiaomi: [
    { key: "xiaomi-15t", label: "Xiaomi 15T" },
    { key: "redmi-note", label: "Redmi Note" },
    { key: "redmi", label: "Redmi" },
    { key: "redmi-pad", label: "Redmi Pad" },
    { key: "poco", label: "Poco" },
  ],
};

/** Brands whose DB `brand` column differs from the UI pill label */
export const BRAND_ALIASES: Record<string, string[]> = {
  Xiaomi: ["Xiaomi", "POCO"],
};

export function getBrandMatches(selectedBrands: string[]): string[] {
  return selectedBrands.flatMap((b) => BRAND_ALIASES[b] ?? [b]);
}

const LINE_MATCHERS: Record<string, (model: string) => boolean> = {
  iphone: (m) => /^iphone/i.test(m),
  ipad: (m) => /^ipad/i.test(m),
  macbook: (m) => /^macbook/i.test(m),
  watch: (m) => /watch/i.test(m),
  airpods: (m) => /airpods/i.test(m),
  "apple-acc": (m) => /^(cabo|carregador|earpods)/i.test(m),
  "galaxy-s": (m) => /^galaxy s/i.test(m),
  "galaxy-a": (m) => /^galaxy a/i.test(m),
  "galaxy-note": (m) => /^galaxy note/i.test(m),
  fold: (m) => /fold/i.test(m),
  flip: (m) => /flip/i.test(m),
  "moto-edge": (m) => /^moto edge/i.test(m),
  "moto-g": (m) => /^moto g/i.test(m),
  "xiaomi-15t": (m) => /^xiaomi 15t/i.test(m),
  "redmi-note": (m) => /^redmi note/i.test(m),
  redmi: (m) => /^redmi(?! (note|pad))/i.test(m),
  "redmi-pad": (m) => /^redmi pad/i.test(m),
  poco: (m) => /^poco/i.test(m),
};

export function matchesModelFilter(model: string, selectedLines: string[]): boolean {
  if (selectedLines.length === 0) return true;
  return selectedLines.some((key) => LINE_MATCHERS[key]?.(model) ?? false);
}

const BRANDS = Object.keys(BRAND_LINES);
const STORAGES = ["64GB", "128GB", "256GB", "512GB", "1TB", "2TB"];

const CONDITIONS = [
  { key: "novo", label: "Novo Lacrado" },
  { key: "seminovo_ouro", label: "Seminovo Ouro" },
  { key: "seminovo_prata", label: "Seminovo Prata" },
  { key: "seminovo_bat70", label: "Seminovo Bat. 70%" },
] as const;

export function conditionLabel(condition: string): string {
  return CONDITIONS.find((c) => c.key === condition)?.label ?? condition;
}

export function isNovo(condition: string): boolean {
  return condition === "novo";
}

const PRICE_RANGES = [
  { label: "Até R$ 3.000", min: 0, max: 3000 },
  { label: "R$ 3.000 – R$ 5.000", min: 3000, max: 5000 },
  { label: "R$ 5.000 – R$ 8.000", min: 5000, max: 8000 },
  { label: "R$ 8.000 – R$ 10.000", min: 8000, max: 10000 },
  { label: "Acima de R$ 10.000", min: 10000, max: 99999 },
];

/* ── Types ───────────────────────────────────────────────────────────────── */

export interface FilterState {
  brands: string[];
  models: string[];
  storages: string[];
  conditions: string[];
  priceMin: number;
  priceMax: number;
}

function toggle<T>(arr: T[], item: T): T[] {
  return arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];
}

/* ── Inline Filter Bar (replaces CategoryPills + filter sidebar) ─────── */

export function InlineFilterBar({
  filters,
  onApply,
}: {
  filters: FilterState;
  onApply: (f: FilterState) => void;
}) {
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  function toggleSection(section: string) {
    setExpandedSection((cur) => (cur === section ? null : section));
  }

  // Available product lines based on selected brands
  const availableLines =
    filters.brands.length > 0
      ? filters.brands.flatMap((b) => BRAND_LINES[b] ?? [])
      : BRANDS.flatMap((b) => BRAND_LINES[b] ?? []);

  const hasActiveFilters =
    filters.brands.length > 0 ||
    filters.models.length > 0 ||
    filters.storages.length > 0 ||
    filters.conditions.length > 0 ||
    filters.priceMin > 0 ||
    filters.priceMax < 99999;

  return (
    <div className="space-y-0">
      {/* Primary filter row */}
      <div className="flex gap-2 px-4 pb-2 overflow-x-auto no-scrollbar">
        {/* Brand pills */}
        {BRANDS.map((brand) => {
          const active = filters.brands.includes(brand);
          return (
            <motion.button
              key={brand}
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                const newBrands = toggle(filters.brands, brand);
                // Clear lines that no longer belong to selected brands
                const validLineKeys = newBrands.length > 0
                  ? newBrands.flatMap((b) => (BRAND_LINES[b] ?? []).map((l) => l.key))
                  : [];
                const validModels = newBrands.length > 0
                  ? filters.models.filter((m) => validLineKeys.includes(m))
                  : filters.models;
                onApply({ ...filters, brands: newBrands, models: validModels });
                if (!active) setExpandedSection("modelo");
              }}
              className={cn(
                "whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-semibold transition-all flex-shrink-0",
                active
                  ? "bg-brand-primary text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
              )}
            >
              {brand}
            </motion.button>
          );
        })}

        <div className="w-px bg-slate-200 dark:bg-slate-700 flex-shrink-0 my-0.5" />

        {/* Dropdown toggles */}
        {[
          { key: "modelo", label: "Modelo", count: filters.models.length },
          { key: "condition", label: "Condição", count: filters.conditions.length },
          { key: "storage", label: "Capacidade", count: filters.storages.length },
          { key: "preco", label: "Preço", count: (filters.priceMin > 0 || filters.priceMax < 99999) ? 1 : 0 },
        ].map(({ key, label, count }) => (
          <motion.button
            key={key}
            whileTap={{ scale: 0.92 }}
            onClick={() => toggleSection(key)}
            className={cn(
              "whitespace-nowrap px-3 py-1.5 rounded-full text-sm font-medium transition-all flex-shrink-0 flex items-center gap-1",
              expandedSection === key
                ? "bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white"
                : count > 0
                  ? "bg-brand-primary/10 text-brand-primary"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
            )}
          >
            {label}
            {count > 0 && <span className="text-xs font-bold">({count})</span>}
            <ChevronDown className={cn("w-3 h-3 transition-transform", expandedSection === key && "rotate-180")} />
          </motion.button>
        ))}

        {hasActiveFilters && (
          <button
            onClick={() => {
              onApply({ brands: [], models: [], storages: [], conditions: [], priceMin: 0, priceMax: 99999 });
              setExpandedSection(null);
            }}
            className="whitespace-nowrap px-3 py-1.5 rounded-full text-sm font-medium text-red-500 bg-red-50 dark:bg-red-950/30 flex-shrink-0"
          >
            Limpar
          </button>
        )}
      </div>

      {/* Secondary filter panel (expandable) */}
      <AnimatePresence>
        {expandedSection && (
          <motion.div
            key={expandedSection}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-3 pt-1">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
                {expandedSection === "modelo" && (
                  <div className="flex flex-wrap gap-2">
                    {availableLines.map((line) => {
                      const active = filters.models.includes(line.key);
                      return (
                        <motion.button
                          key={line.key}
                          whileTap={{ scale: 0.92 }}
                          onClick={() => onApply({ ...filters, models: toggle(filters.models, line.key) })}
                          className={cn(
                            "px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border",
                            active
                              ? "border-brand-primary bg-brand-primary text-white"
                              : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                          )}
                        >
                          {line.label}
                        </motion.button>
                      );
                    })}
                  </div>
                )}

                {expandedSection === "condition" && (
                  <div className="flex flex-wrap gap-2">
                    {CONDITIONS.map((c) => {
                      const active = filters.conditions.includes(c.key);
                      return (
                        <motion.button
                          key={c.key}
                          whileTap={{ scale: 0.92 }}
                          onClick={() => onApply({ ...filters, conditions: toggle(filters.conditions, c.key) })}
                          className={cn(
                            "px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border",
                            active
                              ? "border-brand-primary bg-brand-primary text-white"
                              : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                          )}
                        >
                          {c.label}
                        </motion.button>
                      );
                    })}
                  </div>
                )}

                {expandedSection === "storage" && (
                  <div className="flex flex-wrap gap-2">
                    {STORAGES.map((s) => {
                      const active = filters.storages.includes(s);
                      return (
                        <motion.button
                          key={s}
                          whileTap={{ scale: 0.92 }}
                          onClick={() => onApply({ ...filters, storages: toggle(filters.storages, s) })}
                          className={cn(
                            "px-4 py-2 rounded-full text-xs font-bold transition-all border",
                            active
                              ? "border-brand-primary bg-brand-primary text-white"
                              : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                          )}
                        >
                          {s}
                        </motion.button>
                      );
                    })}
                  </div>
                )}

                {expandedSection === "preco" && (
                  <div className="flex flex-wrap gap-2">
                    {PRICE_RANGES.map((range) => {
                      const active = filters.priceMin === range.min && filters.priceMax === range.max;
                      return (
                        <motion.button
                          key={range.label}
                          whileTap={{ scale: 0.92 }}
                          onClick={() => {
                            if (active) {
                              onApply({ ...filters, priceMin: 0, priceMax: 99999 });
                            } else {
                              onApply({ ...filters, priceMin: range.min, priceMax: range.max });
                            }
                          }}
                          className={cn(
                            "px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border",
                            active
                              ? "border-brand-primary bg-brand-primary text-white"
                              : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                          )}
                        >
                          {range.label}
                        </motion.button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Mobile Bottom Sheet (for "all filters" view) ────────────────────── */

interface FilterBottomSheetProps {
  open: boolean;
  onClose: () => void;
  filters: FilterState;
  onApply: (f: FilterState) => void;
  resultCount: number;
}

export default function FilterBottomSheet({
  open,
  onClose,
  filters,
  onApply,
  resultCount,
}: FilterBottomSheetProps) {
  const availableLines =
    filters.brands.length > 0
      ? filters.brands.flatMap((b) => BRAND_LINES[b] ?? [])
      : BRANDS.flatMap((b) => BRAND_LINES[b] ?? []);

  function reset() {
    onApply({ brands: [], models: [], storages: [], conditions: [], priceMin: 0, priceMax: 99999 });
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end">
          <motion.div
            className="absolute inset-0 bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />

          <motion.div
            className="relative w-full max-w-md mx-auto bg-white dark:bg-slate-900 rounded-t-3xl overflow-hidden flex flex-col max-h-[90dvh]"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex h-5 w-full items-center justify-center pt-2">
              <div className="h-1.5 w-12 rounded-full bg-slate-200 dark:bg-slate-700" />
            </div>

            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800">
              <button onClick={onClose} className="p-1">
                <X className="w-5 h-5 text-slate-600 dark:text-slate-400" />
              </button>
              <h2 className="text-base font-bold">Filtros</h2>
              <button onClick={reset} className="text-brand-primary text-sm font-semibold">
                Resetar
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 pb-32 pt-4 no-scrollbar space-y-6">
              {/* Marca */}
              <section>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Marca</h3>
                <div className="flex gap-2 flex-wrap">
                  {BRANDS.map((brand) => {
                    const active = filters.brands.includes(brand);
                    return (
                      <button
                        key={brand}
                        onClick={() => {
                          const newBrands = toggle(filters.brands, brand);
                          const validLineKeys = newBrands.length > 0
                            ? newBrands.flatMap((b) => (BRAND_LINES[b] ?? []).map((l) => l.key))
                            : [];
                          const validModels = newBrands.length > 0
                            ? filters.models.filter((m) => validLineKeys.includes(m))
                            : filters.models;
                          onApply({ ...filters, brands: newBrands, models: validModels });
                        }}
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
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Modelo</h3>
                <div className="flex flex-wrap gap-2">
                  {availableLines.map((line) => {
                    const active = filters.models.includes(line.key);
                    return (
                      <button
                        key={line.key}
                        onClick={() => onApply({ ...filters, models: toggle(filters.models, line.key) })}
                        className={cn(
                          "px-4 py-2 rounded-full border text-sm font-semibold transition-all",
                          active
                            ? "border-brand-primary bg-brand-primary text-white"
                            : "border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                        )}
                      >
                        {line.label}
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

              {/* Faixa de preço */}
              <section>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Faixa de preço</h3>
                <div className="flex flex-wrap gap-2">
                  {PRICE_RANGES.map((range) => {
                    const active = filters.priceMin === range.min && filters.priceMax === range.max;
                    return (
                      <button
                        key={range.label}
                        onClick={() => {
                          if (active) {
                            onApply({ ...filters, priceMin: 0, priceMax: 99999 });
                          } else {
                            onApply({ ...filters, priceMin: range.min, priceMax: range.max });
                          }
                        }}
                        className={cn(
                          "px-4 py-2 rounded-full border text-sm font-semibold transition-all",
                          active
                            ? "border-brand-primary bg-brand-primary text-white"
                            : "border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                        )}
                      >
                        {range.label}
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Condição */}
              <section>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Condição</h3>
                <div className="flex flex-wrap gap-2">
                  {CONDITIONS.map((c) => {
                    const active = filters.conditions.includes(c.key);
                    return (
                      <button
                        key={c.key}
                        onClick={() => onApply({ ...filters, conditions: toggle(filters.conditions, c.key) })}
                        className={cn(
                          "px-4 py-2 rounded-full border text-sm font-semibold transition-all",
                          active
                            ? "border-brand-primary bg-brand-primary text-white"
                            : "border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                        )}
                      >
                        {c.label}
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>

            <div className="absolute bottom-0 inset-x-0 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={onClose}
                className="w-full h-14 bg-brand-primary hover:bg-brand-primary-hover text-white font-bold rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-brand-primary/20 transition-all active:scale-[0.98]"
              >
                Ver {resultCount} resultado{resultCount !== 1 ? "s" : ""}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/* ── Desktop Sidebar (kept for export compatibility) ─────────────────── */

export function FilterSidebar({
  filters,
  onApply,
}: {
  filters: FilterState;
  onApply: (f: FilterState) => void;
}) {
  const availableLines =
    filters.brands.length > 0
      ? filters.brands.flatMap((b) => BRAND_LINES[b] ?? [])
      : BRANDS.flatMap((b) => BRAND_LINES[b] ?? []);

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900">
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-100 dark:border-slate-800 flex-shrink-0">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">Filtros</h2>
        <button
          onClick={() =>
            onApply({ brands: [], models: [], storages: [], conditions: [], priceMin: 0, priceMax: 99999 })
          }
          className="text-xs text-brand-primary font-semibold hover:underline"
        >
          Resetar
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6 no-scrollbar">
        {/* Marca */}
        <section>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Marca</h3>
          <div className="flex gap-2 flex-wrap">
            {BRANDS.map((brand) => {
              const active = filters.brands.includes(brand);
              return (
                <button
                  key={brand}
                  onClick={() => {
                    const newBrands = toggle(filters.brands, brand);
                    const validLineKeys = newBrands.length > 0
                      ? newBrands.flatMap((b) => (BRAND_LINES[b] ?? []).map((l) => l.key))
                      : [];
                    const validModels = newBrands.length > 0
                      ? filters.models.filter((m) => validLineKeys.includes(m))
                      : filters.models;
                    onApply({ ...filters, brands: newBrands, models: validModels });
                  }}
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

        {/* Modelo */}
        <section>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Modelo</h3>
          <div className="flex flex-wrap gap-2">
            {availableLines.map((line) => {
              const active = filters.models.includes(line.key);
              return (
                <button
                  key={line.key}
                  onClick={() => onApply({ ...filters, models: toggle(filters.models, line.key) })}
                  className={cn(
                    "px-3.5 py-1.5 rounded-full border text-xs font-semibold transition-all",
                    active
                      ? "border-brand-primary bg-brand-primary text-white"
                      : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                  )}
                >
                  {line.label}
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

        {/* Faixa de preço */}
        <section>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Faixa de preço</h3>
          <div className="flex flex-wrap gap-2">
            {PRICE_RANGES.map((range) => {
              const active = filters.priceMin === range.min && filters.priceMax === range.max;
              return (
                <button
                  key={range.label}
                  onClick={() => {
                    if (active) {
                      onApply({ ...filters, priceMin: 0, priceMax: 99999 });
                    } else {
                      onApply({ ...filters, priceMin: range.min, priceMax: range.max });
                    }
                  }}
                  className={cn(
                    "px-3.5 py-1.5 rounded-full border text-xs font-semibold transition-all",
                    active
                      ? "border-brand-primary bg-brand-primary text-white"
                      : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                  )}
                >
                  {range.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Condição */}
        <section>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Condição</h3>
          <div className="flex flex-wrap gap-2">
            {CONDITIONS.map((c) => {
              const active = filters.conditions.includes(c.key);
              return (
                <button
                  key={c.key}
                  onClick={() => onApply({ ...filters, conditions: toggle(filters.conditions, c.key) })}
                  className={cn(
                    "px-3.5 py-1.5 rounded-full border text-xs font-semibold transition-all",
                    active
                      ? "border-brand-primary bg-brand-primary text-white"
                      : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                  )}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
