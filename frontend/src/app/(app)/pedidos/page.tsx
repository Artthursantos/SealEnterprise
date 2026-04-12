"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Order, OrderStatus } from "@/types/order";
import { fetchOrders } from "@/services/orders.service";
import { ChevronDown, Package, Truck, Clock, CheckCircle, XCircle } from "lucide-react";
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
    pending: { label: "Aguardando", color: "bg-amber-100 text-amber-700", Icon: Clock },
    confirmed: { label: "Confirmado", color: "bg-blue-100 text-blue-700", Icon: CheckCircle },
    in_transit: { label: "Em Trânsito", color: "bg-teal-100 text-teal-700", Icon: Truck },
    delivered: { label: "Entregue", color: "bg-emerald-100 text-emerald-700", Icon: CheckCircle },
    cancelled: { label: "Cancelado", color: "bg-red-100 text-red-500", Icon: XCircle },
};

type FilterTab = "todos" | OrderStatus;
const TABS: { key: FilterTab; label: string }[] = [
    { key: "todos", label: "Todos" },
    { key: "in_transit", label: "Em Trânsito" },
    { key: "pending", label: "Aguardando" },
    { key: "delivered", label: "Entregue" },
];

function OrderCard({ order }: { order: Order }) {
    const [expanded, setExpanded] = useState(false);
    const prefersReduced = useReducedMotion();
    const cfg = statusConfig[order.status];
    const { Icon } = cfg;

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
                                #{order.id.slice(0, 8).toUpperCase()}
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
                            {formatDate(order.createdAt)}
                        </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                        <p className="text-base font-black text-slate-900 dark:text-white">
                            {formatBRL(order.totalPrice)}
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

            <AnimatePresence>
                {expanded && (
                    <motion.div
                        initial={prefersReduced ? {} : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={prefersReduced ? {} : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                    >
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
                                            {item.quantity}x · {formatBRL(item.unitPrice)}/un.
                                        </p>
                                    </div>
                                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex-shrink-0">
                                        {formatBRL(item.unitPrice * item.quantity)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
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
    const [loading, setLoading] = useState(true);
    const prefersReduced = useReducedMotion();

    useEffect(() => {
        setLoading(true);
        fetchOrders(activeTab !== "todos" ? activeTab : undefined)
            .then((data) => {
                setOrders(data);
            })
            .catch(() => setOrders([]))
            .finally(() => setLoading(false));
    }, [activeTab]);

    return (
        <div className="min-h-screen bg-brand-bg-light dark:bg-slate-950 pb-24 md:max-w-4xl md:mx-auto">
            <motion.div initial={prefersReduced ? {} : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="px-4 pt-4 pb-3 md:px-8 md:pt-6">
                <h1 className="text-2xl font-black text-slate-900 dark:text-white">Meus Pedidos</h1>
                <p className="text-sm text-slate-500">{orders.length} pedidos no total</p>
            </motion.div>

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
                        orders.map((order, i) => (
                            <motion.div
                                key={order.id}
                                initial={prefersReduced ? {} : { opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.4, delay: i * 0.06 }}
                            >
                                <OrderCard order={order} />
                            </motion.div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}
