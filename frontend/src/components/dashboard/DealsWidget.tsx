"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, TrendingDown, ShoppingCart, Flame } from "lucide-react";
import { fetchDeals } from "@/services/products.service";
import type { Product } from "@/types/product";
import { useCartStore } from "@/store/cartStore";

function formatBRL(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 });
}

export default function DealsWidget() {
  const prefersReduced = useReducedMotion();
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const addItem = useCartStore((s) => s.addItem);

  useEffect(() => {
    fetchDeals(5)
      .then(setItems)
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <section className="mt-6 px-5 md:mt-0 md:px-0">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold tracking-tight flex items-center gap-2">
            <Flame className="w-5 h-5 text-orange-500" />
            Em Conta Agora
          </h2>
        </div>
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-20 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
          ))}
        </div>
      </section>
    );
  }

  if (items.length === 0) return null;

  return (
    <section className="mt-6 px-5 md:mt-0 md:px-0">
      <motion.div
        initial={prefersReduced ? {} : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="flex items-center justify-between mb-4"
      >
        <h2 className="text-lg font-bold tracking-tight flex items-center gap-2">
          <Flame className="w-5 h-5 text-orange-500" />
          Em Conta Agora
        </h2>
        <Link
          href="/catalogo"
          className="text-brand-primary text-xs font-bold flex items-center gap-1 group"
        >
          Ver todos
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </motion.div>

      <div className="space-y-3">
        {items.map((item, idx) => {
          const canBuy = item.price != null;
          const discount =
            canBuy && item.previousPrice != null && item.previousPrice > 0
              ? Math.round(((item.previousPrice - item.price!) / item.previousPrice) * 100)
              : 0;

          return (
            <motion.div
              key={item.id}
              initial={prefersReduced ? {} : { opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35, delay: 0.08 * idx }}
              className="group flex items-center gap-3 p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm"
            >
              {/* Thumbnail */}
              <div className="w-14 h-14 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center p-1.5 flex-shrink-0">
                {item.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-full object-contain"
                  />
                ) : (
                  <div className="w-full h-full bg-slate-200 dark:bg-slate-700 rounded-lg" />
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-bold text-slate-800 dark:text-white truncate">
                  {item.model}
                </h3>
                <p className="text-[11px] text-slate-400 font-medium">
                  {item.storage} {item.color ? `• ${item.color}` : ""}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  {canBuy && item.previousPrice != null && (
                    <span className="text-slate-400 text-[11px] line-through">
                      {formatBRL(item.previousPrice)}
                    </span>
                  )}
                  <span className="text-emerald-600 font-bold text-sm">
                    {canBuy ? formatBRL(item.price!) : "—"}
                  </span>
                </div>
              </div>

              {/* Discount badge + cart */}
              <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                {canBuy && discount > 0 && (
                  <span className="flex items-center gap-0.5 bg-emerald-500/10 text-emerald-600 text-[11px] font-bold px-2 py-0.5 rounded-lg">
                    <TrendingDown className="w-3 h-3" />
                    -{discount}%
                  </span>
                )}
                <button
                  onClick={() => canBuy && addItem(item.id, 1)}
                  disabled={!canBuy}
                  className="p-1.5 rounded-lg bg-brand-primary/10 text-brand-primary hover:bg-brand-primary hover:text-white transition-colors active:scale-90 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:bg-brand-primary/10 disabled:hover:text-brand-primary"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
