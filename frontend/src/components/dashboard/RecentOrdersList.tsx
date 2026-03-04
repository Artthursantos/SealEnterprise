"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  fetchDashboardRecentOrders,
  type DashboardRecentOrder,
} from "@/services/dashboard.service";

const statusMap: Record<string, { label: string; className: string }> = {
  em_transito: {
    label: "EM TRÂNSITO",
    className: "bg-brand-primary text-white",
  },
  aguardando: {
    label: "AGUARDANDO",
    className: "bg-amber-400 text-amber-950",
  },
  entregue: {
    label: "ENTREGUE",
    className: "bg-emerald-100 text-emerald-700",
  },
  cancelado: {
    label: "CANCELADO",
    className: "bg-red-100 text-red-600",
  },
};

function OrderRow({ order }: { order: DashboardRecentOrder }) {
  const status = statusMap[order.status] ?? {
    label: order.status,
    className: "bg-slate-100 text-slate-600",
  };
  const firstItem = order.items[0];
  const subtitle = firstItem
    ? `${firstItem.quantity}x ${firstItem.productName.split(" ").slice(0, 3).join(" ")}`
    : order.supplierName;

  return (
    <Link
      href="/pedidos"
      className="p-5 flex items-center justify-between active:bg-slate-50 dark:active:bg-slate-800 transition-colors"
    >
      <div>
        <p className="text-sm font-bold text-slate-800 dark:text-white">{order.orderNumber}</p>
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
        {order.status === "em_transito" && (
          <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-tighter">
            Chega em breve
          </p>
        )}
      </div>
    </Link>
  );
}

function RecentOrdersSkeleton() {
  return (
    <section className="mt-10 px-5 md:mt-0 md:px-0 animate-pulse">
      <div className="flex items-center justify-between mb-5">
        <div className="h-6 w-28 bg-slate-200 dark:bg-slate-700 rounded" />
      </div>
      <div className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden divide-y divide-slate-50 dark:divide-slate-800">
        {[1, 2, 3].map((n) => (
          <div key={n} className="p-5 flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-4 w-24 bg-slate-200 dark:bg-slate-700 rounded" />
              <div className="h-3 w-36 bg-slate-200 dark:bg-slate-700 rounded" />
            </div>
            <div className="h-7 w-20 bg-slate-200 dark:bg-slate-700 rounded-lg" />
          </div>
        ))}
      </div>
    </section>
  );
}

export default function RecentOrdersList() {
  const [orders, setOrders] = useState<DashboardRecentOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardRecentOrders(3)
      .then(setOrders)
      .catch(() => { /* silently ignore */ })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <RecentOrdersSkeleton />;
  if (orders.length === 0) return null;

  return (
    <section className="mt-10 px-5 md:mt-0 md:px-0">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-xl font-bold tracking-tight">Meus Pedidos</h2>
        <Link
          href="/pedidos"
          className="text-xs font-semibold text-brand-primary hover:underline"
        >
          Ver todos →
        </Link>
      </div>
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-card border border-slate-50 dark:border-slate-800 overflow-hidden divide-y divide-slate-50 dark:divide-slate-800">
        {orders.map((order) => (
          <OrderRow key={order.id} order={order} />
        ))}
      </div>
    </section>
  );
}
