"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { fetchOrders } from "@/services/orders.service";
import type { Order } from "@/types/order";
import { cn } from "@/lib/utils";

const statusMap: Record<string, { label: string; className: string }> = {
  in_transit: {
    label: "EM TRÂNSITO",
    className: "bg-brand-primary text-white",
  },
  pending: {
    label: "AGUARDANDO",
    className: "bg-amber-400 text-amber-950",
  },
  confirmed: {
    label: "CONFIRMADO",
    className: "bg-blue-100 text-blue-700",
  },
  delivered: {
    label: "ENTREGUE",
    className: "bg-emerald-100 text-emerald-700",
  },
  cancelled: {
    label: "CANCELADO",
    className: "bg-red-100 text-red-600",
  },
};

export default function RecentOrdersList() {
  const prefersReduced = useReducedMotion();
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    fetchOrders()
      .then((all) => setOrders(all.slice(0, 3)))
      .catch(() => {/* silently ignore */ });
  }, []);

  return (
    <section className="mt-10 px-5 md:mt-0 md:px-0">
      <motion.div
        initial={prefersReduced ? {} : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="flex items-center justify-between mb-5"
      >
        <h2 className="text-xl font-bold tracking-tight">Meus Pedidos</h2>
        <Link
          href="/pedidos"
          className="text-xs font-semibold text-brand-primary hover:underline"
        >
          Ver todos →
        </Link>
      </motion.div>
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-card border border-slate-50 dark:border-slate-800 overflow-hidden divide-y divide-slate-50 dark:divide-slate-800">
        {orders.length === 0 ? (
          <p className="p-5 text-sm text-slate-400 text-center">Nenhum pedido ainda.</p>
        ) : (
          orders.map((order, index) => {
            const status = statusMap[order.status] ?? {
              label: order.status,
              className: "bg-slate-100 text-slate-600",
            };
            const firstItem = order.items?.[0];
            const subtitle = firstItem
              ? `${firstItem.quantity}x ${firstItem.productName.split(" ").slice(0, 3).join(" ")}`
              : `R$ ${order.totalPrice.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`;

            return (
              <motion.div
                key={order.id}
                initial={prefersReduced ? {} : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 * index }}
              >
                <Link
                  href="/pedidos"
                  className="p-5 flex items-center justify-between active:bg-slate-50 dark:active:bg-slate-800 transition-colors"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-800 dark:text-white">
                      #{order.id.slice(0, 8).toUpperCase()}
                    </p>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">{subtitle}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <span
                      className={cn(
                        "text-[10px] font-black px-3 py-1.5 rounded-lg tracking-widest uppercase",
                        status.className
                      )}
                    >
                      {status.label}
                    </span>
                    {order.status === "in_transit" && (
                      <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-tighter">
                        Chega em breve
                      </p>
                    )}
                  </div>
                </Link>
              </motion.div>
            );
          })
        )}
      </div>
    </section>
  );
}
