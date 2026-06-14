"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Star, ShoppingCart } from "lucide-react";
import { fetchFeaturedProducts } from "@/services/products.service";
import type { Product } from "@/types/product";
import { useCartStore } from "@/store/cartStore";

function formatBRL(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 });
}

export default function BestPricesWidget() {
  const prefersReduced = useReducedMotion();
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const addItem = useCartStore((s) => s.addItem);

  useEffect(() => {
    fetchFeaturedProducts(3)
      .then(setItems)
      .catch(() => {/* silently ignore on dashboard */ })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <section className="mt-10 px-5 md:mt-0 md:px-0">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold tracking-tight">Destaques</h2>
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
      <motion.div
        initial={prefersReduced ? {} : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="flex items-center justify-between mb-5"
      >
        <h2 className="text-xl font-bold tracking-tight">Destaques</h2>
        <Link
          href="/catalogo"
          className="text-brand-primary text-xs font-bold flex items-center gap-1 group"
        >
          Ver catálogo
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </motion.div>

      <div className="space-y-4 md:space-y-0 md:grid md:grid-cols-1 md:gap-4">
        {items.map((item, idx) => {
          const isFirst = idx === 0;
          const canBuy = item.price != null;

          return (
            <motion.div
              key={item.id}
              initial={prefersReduced ? {} : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 * idx }}
              className="group relative bg-white dark:bg-slate-900 p-4 rounded-3xl shadow-card border border-slate-50 dark:border-slate-800"
            >
              <div className="flex gap-4 mb-4">
                {/* Thumbnail */}
                <div className="size-20 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center p-2 overflow-hidden flex-shrink-0">
                  {item.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.imageUrl}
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
                        Destaque
                      </span>
                    </div>
                  )}
                  <h3 className="text-base font-bold text-slate-800 dark:text-white truncate">
                    {item.model}
                  </h3>
                  <p className="text-xs text-slate-400 font-medium">
                    {item.storage} {item.color ? `• ${item.color}` : ""}
                  </p>
                  <p className="text-brand-primary text-lg font-bold leading-none mt-1">
                    {canBuy ? formatBRL(item.price!) : "—"}
                  </p>
                </div>
              </div>

              <button
                onClick={() => canBuy && addItem(item.id, 1)}
                disabled={!canBuy}
                className="w-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-transform disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                Adicionar ao Carrinho
              </button>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}


