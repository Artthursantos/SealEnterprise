"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { fetchSuppliers } from "@/services/products.service";
import type { Supplier } from "@/types/supplier";

export default function SuppliersRow() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);

  useEffect(() => {
    fetchSuppliers({ limit: 10 })
      .then((res) => setSuppliers(res.suppliers))
      .catch(() => {/* silently ignore on dashboard */ });
  }, []);

  if (suppliers.length === 0) return null;

  return (
    <section className="mt-10 mb-6 md:mt-6 md:px-6">
      <div className="px-5 md:px-0 flex items-center justify-between mb-5">
        <h2 className="text-xl font-bold tracking-tight">Fornecedores Premium</h2>
      </div>

      <div className="flex overflow-x-auto gap-8 px-5 no-scrollbar pb-6">
        {suppliers.map((supplier) => {
          const shortName = supplier.name.split(" ")[0];

          return (
            <div key={supplier.id} className="flex flex-col items-center gap-3 flex-shrink-0">
              <div className="relative">
                <div className="size-16 rounded-3xl bg-white dark:bg-slate-900 shadow-card flex items-center justify-center border border-slate-100 dark:border-slate-800 p-3">
                  <span
                    className="text-lg font-black"
                    style={{ color: supplier.color }}
                  >
                    {supplier.initials}
                  </span>
                </div>
                <button className="absolute -bottom-1 -right-1 size-7 bg-brand-primary text-white rounded-full flex items-center justify-center shadow-lg border-2 border-white dark:border-slate-900 active:scale-90 transition-transform">
                  <Plus className="w-3.5 h-3.5" strokeWidth={3} />
                </button>
              </div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                {shortName}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
