"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ClipboardList, Package, ShoppingCart } from "lucide-react";
import { fetchOrders } from "@/services/orders.service";
import { useCartStore } from "@/store/cartStore";

function KpiCardsInner({ totalItems, totalOrders, activeOrders }: { totalItems: number; totalOrders: number; activeOrders: number }) {
  const prefersReduced = useReducedMotion();

  const cards = [
    {
      key: "total",
      icon: <ClipboardList className="w-5 h-5 text-white/80" />,
      className: "flex-shrink-0 w-44 md:w-auto bg-brand-primary p-5 rounded-2xl shadow-lg shadow-brand-primary/20 text-white",
      label: "Total de Pedidos",
      labelClassName: "text-[11px] font-medium text-white/70 uppercase tracking-wide",
      value: String(totalOrders).padStart(2, "0"),
      valueClassName: "text-xl font-bold",
      extra: (
        <div className="mt-2 inline-flex items-center bg-white/20 px-2 py-0.5 rounded text-[10px] font-bold">
          todos os tempos
        </div>
      ),
    },
    {
      key: "active",
      icon: <Package className="w-5 h-5 text-slate-400" />,
      className: "flex-shrink-0 w-40 md:w-auto bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-card border border-slate-100 dark:border-slate-800",
      label: "Em Andamento",
      labelClassName: "text-[11px] font-medium text-slate-500 uppercase tracking-wide",
      value: String(activeOrders).padStart(2, "0"),
      valueClassName: "text-xl font-bold text-slate-800 dark:text-white",
      extra: (
        <p className="text-[10px] text-slate-400 font-medium mt-1">
          confirmados e em trânsito
        </p>
      ),
    },
    {
      key: "cart",
      icon: <ShoppingCart className="w-5 h-5 text-slate-400" />,
      className: "flex-shrink-0 w-40 md:w-auto bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-card border border-slate-100 dark:border-slate-800",
      label: "No Carrinho",
      labelClassName: "text-[11px] font-medium text-slate-500 uppercase tracking-wide",
      value: `${totalItems} ${totalItems === 1 ? "item" : "itens"}`,
      valueClassName: "text-xl font-bold text-slate-800 dark:text-white",
      extra: <p className="text-[10px] text-slate-400 font-medium mt-1">Pronto p/ checkout</p>,
    },
  ];

  return (
    <section className="mt-4">
      <div className="flex overflow-x-auto gap-4 px-5 no-scrollbar py-2 md:grid md:grid-cols-3 md:overflow-visible md:px-6 md:gap-4">
        {cards.map((card, idx) => (
          <motion.div
            key={card.key}
            initial={prefersReduced ? {} : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: (idx + 1) * 0.1 }}
            className={card.className}
          >
            <div className="flex items-center justify-between mb-3">
              {card.icon}
            </div>
            <p className={card.labelClassName}>{card.label}</p>
            <p className={card.valueClassName}>{card.value}</p>
            {card.extra}
          </motion.div>
        ))}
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
