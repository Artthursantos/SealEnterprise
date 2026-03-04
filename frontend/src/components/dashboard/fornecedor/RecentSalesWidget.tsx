"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { CheckCircle, Clock, Truck, XCircle, Loader2 } from "lucide-react";
import { fetchSupplierRecentSales, type SupplierRecentSale } from "@/services/products.service";

function formatBRL(v: number) {
    return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

const statusMap: Record<string, { label: string; className: string; Icon: React.ComponentType<{ className?: string }> }> = {
    em_transito: { label: "Enviado", className: "bg-brand-primary text-white", Icon: Truck },
    aguardando: { label: "Aguardando", className: "bg-amber-400 text-amber-950", Icon: Clock },
    confirmado: { label: "Confirmado", className: "bg-blue-100 text-blue-700", Icon: CheckCircle },
    entregue: { label: "Entregue", className: "bg-emerald-100 text-emerald-700", Icon: CheckCircle },
    cancelado: { label: "Cancelado", className: "bg-red-100 text-red-600", Icon: XCircle },
};

export default function RecentSalesWidget() {
    const [sales, setSales] = useState<SupplierRecentSale[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSupplierRecentSales(5)
            .then(setSales)
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <section className="mt-6 px-5 pb-2 md:mt-0 md:px-0 flex justify-center py-6">
                <Loader2 className="w-6 h-6 text-brand-primary animate-spin" />
            </section>
        );
    }

    if (sales.length === 0) {
        return (
            <section className="mt-6 px-5 pb-2 md:mt-0 md:px-0">
                <h2 className="text-xl font-bold tracking-tight mb-3">Vendas Recentes</h2>
                <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-card p-6 text-center">
                    <p className="text-sm text-slate-400">Nenhuma venda registrada ainda</p>
                </div>
            </section>
        );
    }

    return (
        <section className="mt-6 px-5 pb-2 md:mt-0 md:px-0">
            <div className="flex items-center justify-between mb-3">
                <h2 className="text-xl font-bold tracking-tight">Vendas Recentes</h2>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-card border border-slate-50 dark:border-slate-800 overflow-hidden divide-y divide-slate-50 dark:divide-slate-800">
                {sales.map((sale) => {
                    const cfg = statusMap[sale.status] ?? { label: sale.status, className: "bg-slate-100 text-slate-600", Icon: Clock };
                    const { Icon } = cfg;
                    const firstItem = sale.items[0];

                    return (
                        <div key={sale.id} className="px-4 py-4 flex items-center justify-between gap-3">
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold text-slate-800 dark:text-white">{sale.orderNumber}</p>
                                <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                                    {firstItem ? `${firstItem.quantity}x ${firstItem.productName.split(" ").slice(0, 3).join(" ")}` : sale.buyerName}
                                </p>
                                <p className="text-xs font-bold text-brand-primary mt-0.5">
                                    {formatBRL(sale.totalAmount)}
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
