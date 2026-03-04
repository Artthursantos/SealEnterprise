"use client";

import { useEffect, useState } from "react";
import { Order, OrderStatus } from "@/types/order";
import { apiFetchOrders } from "@/services/orders.service";
import { ChevronDown, Package, Truck, Clock, CheckCircle, XCircle, Copy, Check } from "lucide-react";
import { cn } from "@/lib/utils";

function formatBRL(v: number) {
    return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

const statusConfig: Record<
    OrderStatus,
    { label: string; color: string; Icon: React.ComponentType<{ className?: string }> }
> = {
    aguardando: { label: "Aguardando", color: "bg-amber-100 text-amber-700", Icon: Clock },
    confirmado: { label: "Confirmado", color: "bg-blue-100 text-blue-700", Icon: CheckCircle },
    em_transito: { label: "Em Tr\u00e2nsito", color: "bg-teal-100 text-teal-700", Icon: Truck },
    entregue: { label: "Entregue", color: "bg-emerald-100 text-emerald-700", Icon: CheckCircle },
    cancelado: { label: "Cancelado", color: "bg-red-100 text-red-500", Icon: XCircle },
};

type FilterTab = "todos" | OrderStatus;
const TABS: { key: FilterTab; label: string }[] = [
    { key: "todos", label: "Todos" },
    { key: "em_transito", label: "Em Tr\u00e2nsito" },
    { key: "aguardando", label: "Aguardando" },
    { key: "entregue", label: "Entregue" },
];

function OrderCard({ order }: { order: Order }) {
    const [expanded, setExpanded] = useState(false);
    const [copied, setCopied] = useState(false);
    const cfg = statusConfig[order.status];
    const { Icon } = cfg;

    function copyTracking() {
        if (!order.trackingCode) return;
        navigator.clipboard.writeText(order.trackingCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    }

    return (
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-card overflow-hidden">
            <button
                onClick={() => setExpanded((v) => !v)}
                className="w-full text-left px-4 py-4"
            >
                <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-bold text-slate-900 dark:text-white">
                                {order.orderNumber}
                            </span>
                            <span
                                className={cn(
                                    "inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full",
                                    cfg.color
                                )}
                            >
                                <Icon className="w-3 h-3" />
                                {cfg.label}
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                            {order.supplierName} \u00b7 {formatDate(order.createdAt)}
                        </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                        <p className="text-base font-black text-slate-900 dark:text-white">
                            {formatBRL(order.totalAmount)}
                        </p>
                        <ChevronDown
                            className={cn(
                                "w-4 h-4 text-slate-400 ml-auto mt-0.5 transition-transform duration-200",
                                expanded && "rotate-180"
                            )}
                        />
                    </div>
                </div>
            </button>

            {expanded && (
                <div className="border-t border-slate-100 dark:border-slate-800 px-4 py-3 space-y-3">
                    {order.items.map((item, i) => (
                        <div key={i} className="flex gap-3 items-center">
                            <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0">
                                <Package className="w-4 h-4 text-slate-400" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-medium text-slate-900 dark:text-white line-clamp-1">
                                    {item.productName}
                                </p>
                                <p className="text-xs text-slate-400">
                                    {item.quantity}x \u00b7 {formatBRL(item.unitPrice)}/un.
                                </p>
                            </div>
                            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex-shrink-0">
                                {formatBRL(item.totalPrice)}
                            </span>
                        </div>
                    ))}

                    {order.trackingCode && (
                        <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-800 rounded-xl px-3 py-2">
                            <div>
                                <p className="text-xs text-slate-400 font-medium">Rastreamento</p>
                                <p className="text-xs font-mono font-bold text-slate-700 dark:text-slate-200">
                                    {order.trackingCode}
                                </p>
                            </div>
                            <button
                                onClick={copyTracking}
                                className="text-slate-400 hover:text-brand-primary transition-colors p-1"
                                aria-label="Copiar c\u00f3digo"
                            >
                                {copied ? (
                                    <Check className="w-4 h-4 text-emerald-500" />
                                ) : (
                                    <Copy className="w-4 h-4" />
                                )}
                            </button>
                        </div>
                    )}

                    {order.estimatedDelivery && (
                        <p className="text-xs text-slate-400">
                            Previs\u00e3o de entrega:{" "}
                            <span className="font-semibold text-slate-600 dark:text-slate-300">
                                {formatDate(order.estimatedDelivery)}
                            </span>
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}

function OrdersSkeleton() {
    return (
        <div className="px-4 space-y-3 md:px-8 animate-pulse">
            {[1, 2, 3].map((n) => (
                <div key={n} className="bg-white dark:bg-slate-900 rounded-2xl p-4 h-20">
                    <div className="flex justify-between gap-3">
                        <div className="flex-1 space-y-2">
                            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/3" />
                            <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
                        </div>
                        <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded w-16" />
                    </div>
                </div>
            ))}
        </div>
    );
}

export default function PedidosPage() {
    const [activeTab, setActiveTab] = useState<FilterTab>("todos");
    const [orders, setOrders] = useState<Order[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        apiFetchOrders(activeTab !== "todos" ? activeTab : undefined)
            .then(({ orders: data, meta }) => {
                setOrders(data);
                setTotal(meta.total);
            })
            .catch(() => setOrders([]))
            .finally(() => setLoading(false));
    }, [activeTab]);

    return (
        <div className="min-h-screen bg-brand-bg-light dark:bg-slate-950 pb-24 md:max-w-4xl md:mx-auto">
            <div className="px-4 pt-4 pb-3 md:px-8 md:pt-6">
                <h1 className="text-2xl font-black text-slate-900 dark:text-white">Meus Pedidos</h1>
                <p className="text-sm text-slate-500">{total} pedidos no total</p>
            </div>

            <div className="flex gap-2 px-4 pb-4 overflow-x-auto no-scrollbar md:px-8">
                {TABS.map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={cn(
                            "flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all",
                            activeTab === tab.key
                                ? "bg-brand-primary text-white shadow-sm"
                                : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                        )}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {loading ? (
                <OrdersSkeleton />
            ) : (
                <div className="px-4 space-y-3 md:px-8 md:space-y-0 md:grid md:grid-cols-2 md:gap-4 md:items-start">
                    {orders.length === 0 ? (
                        <div className="col-span-2 text-center py-16">
                            <Package className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                            <p className="text-sm text-slate-400">Nenhum pedido encontrado</p>
                        </div>
                    ) : (
                        orders.map((order) => <OrderCard key={order.id} order={order} />)
                    )}
                </div>
            )}
        </div>
    );
}
