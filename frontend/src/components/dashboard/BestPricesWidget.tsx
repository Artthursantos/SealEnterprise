"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Star, ShoppingCart, Zap } from "lucide-react";
import { fetchDashboardBestPrices } from "@/services/dashboard.service";
import type { BestPriceItem } from "@/services/products.service";

function formatBRL(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 });
}

export default function BestPricesWidget() {
  const [items, setItems] = useState<BestPriceItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardBestPrices(3)
      .then(setItems)
      .catch(() => {/* silently ignore on dashboard */ })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <section className="mt-10 px-5 md:mt-0 md:px-0">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold tracking-tight">Melhores Preços Agora</h2>
        </div>
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-32 rounded-3xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
          ))}
        </div>
      </section>
    );
  }

  if (items.length === 0) return null;

  return (
    <section className="mt-10 px-5 md:mt-0 md:px-0">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-xl font-bold tracking-tight">Melhores Preços Agora</h2>
        <Link
          href="/catalogo"
          className="text-brand-primary text-xs font-bold flex items-center gap-1 group"
        >
          Ver catálogo
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      <div className="space-y-4 md:space-y-0 md:grid md:grid-cols-1 md:gap-4">
        {items.map((item, idx) => {
          const isFirst = idx === 0;

          return (
            <div
              key={item.productId}
              className="group relative bg-white dark:bg-slate-900 p-4 rounded-3xl shadow-card border border-slate-50 dark:border-slate-800"
            >
              <div className="flex gap-4 mb-4">
                {/* Thumbnail */}
                <div className="size-20 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center p-2 overflow-hidden flex-shrink-0">
                  {item.images[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.images[0]}
                      alt={item.name}
                      className="h-full object-contain group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full bg-slate-200 dark:bg-slate-700 rounded-xl" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  {isFirst && (
                    <div className="flex items-center gap-1 mb-1">
                      <span className="bg-brand-badge-gold/20 text-amber-600 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase flex items-center gap-1">
                        <Star className="w-2.5 h-2.5" />
                        Melhor Preço
                      </span>
                    </div>
                  )}
                  <h3 className="text-base font-bold text-slate-800 dark:text-white truncate">
                    {item.model}
                  </h3>
                  <p className="text-xs text-slate-400 font-medium">
                    {item.supplierName} • {item.storage}
                  </p>
                  <div className="flex items-baseline gap-2 mt-1">
                    <p className="text-brand-primary text-lg font-bold leading-none">
                      {formatBRL(item.bestPrice)}
                    </p>
                    {item.percentBelowAverage > 0 && (
                      <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 dark:bg-emerald-900/20 px-1.5 rounded">
                        ↓ {item.percentBelowAverage.toFixed(1)}% abaixo
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-transform">
                  <ShoppingCart className="w-3.5 h-3.5" />
                  +1 Carrinho
                </button>
                <button className="bg-brand-primary text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md shadow-brand-primary/20 active:scale-95 transition-transform">
                  <Zap className="w-3.5 h-3.5" />
                  Comprar Agora
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

