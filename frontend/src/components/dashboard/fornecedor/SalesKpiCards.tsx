"use client";

import { useEffect, useState } from "react";
import { TrendingUp, ShoppingBag, Package, TrendingDown, Loader2 } from "lucide-react";
import { fetchSupplierDashboardSummary, type SupplierDashboardSummary } from "@/services/products.service";

function formatBRL(v: number) {
    return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

interface KpiCardProps {
    label: string;
    value: string;
    change?: number;
    Icon: React.ComponentType<{ className?: string }>;
    accent?: string;
}

function KpiCard({ label, value, change, Icon, accent = "bg-brand-primary/10" }: KpiCardProps) {
    const positive = (change ?? 0) >= 0;
    return (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-card flex flex-col gap-2">
            <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">{label}</span>
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${accent}`}>
                    <Icon className="w-4 h-4 text-brand-primary" />
                </div>
            </div>
            <p className="text-xl font-black text-slate-900 dark:text-white leading-none">{value}</p>
            {change !== undefined && (
                <div className={`flex items-center gap-1 text-xs font-semibold ${positive ? "text-emerald-500" : "text-red-400"}`}>
                    {positive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    <span>{positive ? "+" : ""}{change}% vs mês anterior</span>
                </div>
            )}
        </div>
    );
}

export default function SalesKpiCards() {
    const [data, setData] = useState<SupplierDashboardSummary | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSupplierDashboardSummary()
            .then(setData)
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <section className="px-5 mt-4 md:px-6 flex justify-center py-8">
                <Loader2 className="w-6 h-6 text-brand-primary animate-spin" />
            </section>
        );
    }

    if (!data) return null;

    return (
        <section className="px-5 mt-4 md:px-6">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                <div className="col-span-2 md:col-span-1">
                    <KpiCard
                        label="Faturamento do mês"
                        value={formatBRL(data.totalRevenue)}
                        change={data.revenuePercentChange}
                        Icon={TrendingUp}
                        accent="bg-brand-primary/10"
                    />
                </div>
                <KpiCard
                    label="Pedidos recebidos"
                    value={String(data.ordersReceived)}
                    change={data.ordersPercentChange}
                    Icon={ShoppingBag}
                    accent="bg-blue-50"
                />
                <KpiCard
                    label="Produtos ativos"
                    value={`${data.activeProducts}/${data.totalProducts}`}
                    Icon={Package}
                    accent="bg-amber-50"
                />
            </div>
        </section>
    );
}
