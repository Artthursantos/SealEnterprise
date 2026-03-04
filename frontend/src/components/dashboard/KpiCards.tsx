"use client";

import { useEffect, useState } from "react";
import { TrendingUp, Package, ShoppingCart } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { fetchDashboardSummary, type DashboardSummary } from "@/services/dashboard.service";

function formatBRL(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 });
}

function KpiSkeleton() {
  return (
    <section className="mt-4">
      <div className="flex overflow-x-auto gap-4 px-5 no-scrollbar py-2 md:grid md:grid-cols-3 md:overflow-visible md:px-6 md:gap-4 animate-pulse">
        <div className="flex-shrink-0 w-44 md:w-auto bg-brand-primary/30 h-28 rounded-2xl" />
        <div className="flex-shrink-0 w-40 md:w-auto bg-slate-100 dark:bg-slate-800 h-28 rounded-2xl" />
        <div className="flex-shrink-0 w-40 md:w-auto bg-slate-100 dark:bg-slate-800 h-28 rounded-2xl" />
      </div>
    </section>
  );
}

function KpiCardsInner({
  summary,
  totalItems,
}: {
  summary: DashboardSummary;
  totalItems: number;
}) {
  const { totalSaved, percentChange, activeOrders, activeOrdersInTransit } = summary;
  const sign = percentChange >= 0 ? "+" : "";

  return (
    <section className="mt-4">
      <div className="flex overflow-x-auto gap-4 px-5 no-scrollbar py-2 md:grid md:grid-cols-3 md:overflow-visible md:px-6 md:gap-4">
        {/* Economia */}
        <div className="flex-shrink-0 w-44 md:w-auto bg-brand-primary p-5 rounded-2xl shadow-lg shadow-brand-primary/20 text-white">
          <div className="flex items-center justify-between mb-3">
            <TrendingUp className="w-5 h-5 text-white/80" />
          </div>
          <p className="text-[11px] font-medium text-white/70 uppercase tracking-wide">
            Economia no Mês
          </p>
          <p className="text-xl font-bold">{formatBRL(totalSaved)}</p>
          <div className="mt-2 inline-flex items-center bg-white/20 px-2 py-0.5 rounded text-[10px] font-bold">
            {sign}{percentChange.toFixed(1)}% vs. anterior
          </div>
        </div>

        {/* Pedidos Ativos */}
        <div className="flex-shrink-0 w-40 md:w-auto bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-card border border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-3">
            <Package className="w-5 h-5 text-slate-400" />
          </div>
          <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">
            Pedidos Ativos
          </p>
          <p className="text-xl font-bold text-slate-800 dark:text-white">
            {String(activeOrders).padStart(2, "0")}
          </p>
          <p className="text-[10px] text-slate-400 font-medium mt-1">
            {activeOrdersInTransit} em trânsito
          </p>
        </div>

        {/* Carrinho */}
        <div className="flex-shrink-0 w-40 md:w-auto bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-card border border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-3">
            <ShoppingCart className="w-5 h-5 text-slate-400" />
          </div>
          <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">
            No Carrinho
          </p>
          <p className="text-xl font-bold text-slate-800 dark:text-white">
            {totalItems} {totalItems === 1 ? "item" : "itens"}
          </p>
          <p className="text-[10px] text-slate-400 font-medium mt-1">Pronto p/ checkout</p>
        </div>
      </div>
    </section>
  );
}

export default function KpiCards() {
  const totalItems = useCartStore((s) => s.totalItems);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);

  useEffect(() => {
    fetchDashboardSummary()
      .then(setSummary)
      .catch(() => { /* silently ignore on dashboard */ });
  }, []);

  if (!summary) return <KpiSkeleton />;

  return <KpiCardsInner summary={summary} totalItems={totalItems} />;
}
