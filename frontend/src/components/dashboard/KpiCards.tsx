"use client";

import { TrendingUp, Package, ShoppingCart } from "lucide-react";
import { mockOrders } from "@/data/mock/orders";
import { useCartStore } from "@/store/cartStore";

const activeOrders = mockOrders.filter(
  (o) => o.status === "em_transito" || o.status === "aguardando"
).length;

const inTransit = mockOrders.filter((o) => o.status === "em_transito").length;

function KpiCardsInner({ totalItems }: { totalItems: number }) {
  return (
    <section className="mt-4">
      <div className="flex overflow-x-auto gap-4 px-5 no-scrollbar py-2 md:grid md:grid-cols-3 md:overflow-visible md:px-6 md:gap-4">
        {/* Economia - teal highlight card */}
        <div className="flex-shrink-0 w-44 md:w-auto bg-brand-primary p-5 rounded-2xl shadow-lg shadow-brand-primary/20 text-white">
          <div className="flex items-center justify-between mb-3">
            <TrendingUp className="w-5 h-5 text-white/80" />
          </div>
          <p className="text-[11px] font-medium text-white/70 uppercase tracking-wide">
            Economia no Mês
          </p>
          <p className="text-xl font-bold">R$ 1.250,00</p>
          <div className="mt-2 inline-flex items-center bg-white/20 px-2 py-0.5 rounded text-[10px] font-bold">
            +12% vs. anterior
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
            {inTransit} em trânsito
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
  return <KpiCardsInner totalItems={totalItems} />;
}
