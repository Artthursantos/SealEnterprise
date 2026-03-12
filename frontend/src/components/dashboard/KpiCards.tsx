"use client";

import { useEffect, useState } from "react";
import { ClipboardList, Package, ShoppingCart } from "lucide-react";
import { fetchOrders } from "@/services/orders.service";
import { useCartStore } from "@/store/cartStore";

function KpiCardsInner({ totalItems, totalOrders, activeOrders }: { totalItems: number; totalOrders: number; activeOrders: number }) {
  return (
    <section className="mt-4">
      <div className="flex overflow-x-auto gap-4 px-5 no-scrollbar py-2 md:grid md:grid-cols-3 md:overflow-visible md:px-6 md:gap-4">
        {/* Total de Pedidos */}
        <div className="flex-shrink-0 w-44 md:w-auto bg-brand-primary p-5 rounded-2xl shadow-lg shadow-brand-primary/20 text-white">
          <div className="flex items-center justify-between mb-3">
            <ClipboardList className="w-5 h-5 text-white/80" />
          </div>
          <p className="text-[11px] font-medium text-white/70 uppercase tracking-wide">
            Total de Pedidos
          </p>
          <p className="text-xl font-bold">{String(totalOrders).padStart(2, "0")}</p>
          <div className="mt-2 inline-flex items-center bg-white/20 px-2 py-0.5 rounded text-[10px] font-bold">
            todos os tempos
          </div>
        </div>

        {/* Pedidos Ativos */}
        <div className="flex-shrink-0 w-40 md:w-auto bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-card border border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-3">
            <Package className="w-5 h-5 text-slate-400" />
          </div>
          <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">
            Em Andamento
          </p>
          <p className="text-xl font-bold text-slate-800 dark:text-white">
            {String(activeOrders).padStart(2, "0")}
          </p>
          <p className="text-[10px] text-slate-400 font-medium mt-1">
            confirmados e em trânsito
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
  const [totalOrders, setTotalOrders] = useState(0);
  const [activeOrders, setActiveOrders] = useState(0);

  useEffect(() => {
    fetchOrders()
      .then((orders) => {
        setTotalOrders(orders.length);
        setActiveOrders(
          orders.filter((o) => o.status === "confirmed" || o.status === "in_transit").length
        );
      })
      .catch(() => {/* silently ignore */ });
  }, []);

  return <KpiCardsInner totalItems={totalItems} totalOrders={totalOrders} activeOrders={activeOrders} />;
}
