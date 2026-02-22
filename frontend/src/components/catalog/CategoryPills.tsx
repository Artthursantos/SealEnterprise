"use client";

import { cn } from "@/lib/utils";
import type { ProductCategory } from "@/types/product";

const categories: { value: ProductCategory | "all"; label: string }[] = [
  { value: "all", label: "Tudo" },
  { value: "iphones", label: "iPhones" },
  { value: "samsung", label: "Samsung" },
  { value: "macbooks", label: "MacBooks" },
  { value: "acessorios", label: "Acessórios" },
];

interface CategoryPillsProps {
  active: ProductCategory | "all";
  onChange: (v: ProductCategory | "all") => void;
}

export default function CategoryPills({ active, onChange }: CategoryPillsProps) {
  return (
    <div className="flex gap-2 px-4 pb-3 overflow-x-auto no-scrollbar">
      {categories.map(({ value, label }) => (
        <button
          key={value}
          onClick={() => onChange(value)}
          className={cn(
            "whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-semibold transition-all",
            active === value
              ? "bg-brand-primary text-white"
              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
