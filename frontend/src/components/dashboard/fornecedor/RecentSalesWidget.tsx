"use client";

import { mockOrders } from "@/data/mock/orders";
import { cn } from "@/lib/utils";
import { CheckCircle, Clock, Truck, XCircle } from "lucide-react";

// TODO: substituir por pedidos reais recebidos pelo fornecedor autenticado (Supabase)
const MY_SUPPLIER_NAME = "TechDistribuidora SP";

function formatBRL(v: number) {
    return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

const statusMap: Record<string, { label: string; className: string; Icon: React.ComponentType<{ className?: string }> }> = {
    em_transito: { label: "Enviado", className: "bg-brand-primary text-white", Icon: Truck },
    aguardando: { label: "Aguardando", className: "bg-amber-400 text-amber-950", Icon: Clock },
    entregue: { label: "Entregue", className: "bg-emerald-100 text-emerald-700", Icon: CheckCircle },
    cancelado: { label: "Cancelado", className: "bg-red-100 text-red-600", Icon: XCircle },
};

export default function RecentSalesWidget() {
    // Pedidos onde este fornecedor aparece
    const mySales = mockOrders.filter((o) =>
        o.items.some((i) => i.supplierName === MY_SUPPLIER_NAME)
    );

    if (mySales.length === 0) return null;

    return (
        <section className="mt-6 px-5 pb-2 md:mt-0 md:px-0">
            <div className="flex items-center justify-between mb-3">
                <h2 className="text-xl font-bold tracking-tight">Vendas Recentes</h2>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-card border border-slate-50 dark:border-slate-800 overflow-hidden divide-y divide-slate-50 dark:divide-slate-800">
                {mySales.map((order) => {
                    const cfg = statusMap[order.status] ?? { label: order.status, className: "bg-slate-100 text-slate-600", Icon: Clock };
                    const { Icon } = cfg;
                    const firstItem = order.items[0];

                    return (
                        <div key={order.id} className="px-4 py-4 flex items-center justify-between gap-3">
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold text-slate-800 dark:text-white">{order.orderNumber}</p>
                                <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                                    {firstItem.quantity}x {firstItem.productName.split(" ").slice(0, 3).join(" ")}
                                </p>
                                <p className="text-xs font-bold text-brand-primary mt-0.5">
                                    {formatBRL(order.totalAmount)}
                                </p>
                            </div>
                            <span className={cn(
                                "inline-flex items-center gap-1 text-[10px] font-black px-2.5 py-1.5 rounded-lg tracking-wide uppercase flex-shrink-0",
                                cfg.className
                            )}>
                                <Icon className="w-3 h-3" />
                                {cfg.label}
                            </span>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
