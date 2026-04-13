"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { CheckCircle2, Package, ArrowRight, AlertCircle } from "lucide-react";
import { fetchOrderById, buildOrderWhatsAppUrl } from "@/services/orders.service";
import type { Order } from "@/types/order";

function formatBRL(v: number) {
    return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatDate(d: string) {
    return new Date(d).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function WhatsAppIcon() {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" aria-hidden="true">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
        </svg>
    );
}

function ConfirmationSkeleton() {
    return (
        <div className="min-h-screen bg-brand-bg-light dark:bg-slate-950 px-4 py-8 md:max-w-xl md:mx-auto animate-pulse">
            <div className="flex flex-col items-center gap-4 mb-8">
                <div className="w-16 h-16 rounded-full bg-slate-200 dark:bg-slate-800" />
                <div className="h-6 w-48 bg-slate-200 dark:bg-slate-800 rounded-lg" />
                <div className="h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded-lg" />
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 space-y-4">
                {[1, 2, 3].map((n) => (
                    <div key={n} className="h-14 bg-slate-100 dark:bg-slate-800 rounded-xl" />
                ))}
            </div>
        </div>
    );
}

export default function OrderConfirmationPage() {
    const params = useParams();
    const orderId = params.id as string;
    const prefersReduced = useReducedMotion();

    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        if (!orderId) return;
        fetchOrderById(orderId)
            .then((data) => {
                if (data) setOrder(data);
                else setError(true);
            })
            .catch(() => setError(true))
            .finally(() => setLoading(false));
    }, [orderId]);

    if (loading) return <ConfirmationSkeleton />;

    if (error || !order) {
        return (
            <div className="min-h-screen bg-brand-bg-light dark:bg-slate-950 flex flex-col items-center justify-center gap-4 px-6 text-center">
                <AlertCircle className="w-12 h-12 text-slate-300" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Pedido não encontrado</h2>
                <p className="text-sm text-slate-500 max-w-xs">
                    Não foi possível localizar este pedido. Verifique o link ou tente novamente.
                </p>
                <Link
                    href="/pedidos"
                    className="mt-2 px-5 py-2.5 rounded-xl bg-brand-primary text-white text-sm font-semibold"
                >
                    Ver Meus Pedidos
                </Link>
            </div>
        );
    }

    function handleWhatsApp() {
        if (!order) return;
        const url = buildOrderWhatsAppUrl(order);
        window.open(url, "_blank");
    }

    return (
        <div className="min-h-screen bg-brand-bg-light dark:bg-slate-950 pb-32 md:pb-8">
            <div className="px-4 py-8 md:max-w-xl md:mx-auto">
                {/* Success header */}
                <motion.div
                    initial={prefersReduced ? {} : { opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="flex flex-col items-center text-center mb-8"
                >
                    <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center mb-4">
                        <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                    </div>
                    <h1 className="text-2xl font-black text-slate-900 dark:text-white">
                        Pedido Confirmado!
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Pedido #{order.id.slice(0, 8).toUpperCase()} criado em {formatDate(order.createdAt)}
                    </p>
                </motion.div>

                {/* Order items card */}
                <motion.div
                    initial={prefersReduced ? {} : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.15 }}
                    className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden"
                >
                    <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
                        <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <Package className="w-4 h-4 text-brand-primary" />
                            Itens do Pedido
                        </h2>
                    </div>

                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {order.items.map((item) => (
                            <div key={item.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                                        {item.productName}
                                    </p>
                                    <p className="text-xs text-slate-400 mt-0.5">
                                        {item.quantity}x {formatBRL(item.unitPrice)}
                                    </p>
                                </div>
                                <span className="text-sm font-bold text-slate-900 dark:text-white flex-shrink-0">
                                    {formatBRL(item.unitPrice * item.quantity)}
                                </span>
                            </div>
                        ))}
                    </div>

                    {/* Total */}
                    <div className="px-5 py-4 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-600 dark:text-slate-300">Total</span>
                        <span className="text-xl font-black text-slate-900 dark:text-white">
                            {formatBRL(order.totalPrice)}
                        </span>
                    </div>
                </motion.div>

                {/* Actions */}
                <motion.div
                    initial={prefersReduced ? {} : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.3 }}
                    className="mt-6 space-y-3"
                >
                    {/* WhatsApp button */}
                    <button
                        onClick={handleWhatsApp}
                        className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#25D366] hover:bg-[#20bd59] text-white py-4 font-bold text-sm shadow-lg shadow-[#25D366]/20 active:scale-[0.98] transition-all"
                    >
                        <WhatsAppIcon />
                        Enviar Pedido no WhatsApp
                    </button>

                    {/* Secondary link */}
                    <Link
                        href="/pedidos"
                        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 py-3.5 font-semibold text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-all active:scale-[0.98]"
                    >
                        Ver Meus Pedidos
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </motion.div>

                {/* Info note */}
                <motion.p
                    initial={prefersReduced ? {} : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="text-center text-xs text-slate-400 mt-6 max-w-xs mx-auto"
                >
                    Envie o pedido pelo WhatsApp para que nossa equipe finalize o processo de pagamento e entrega.
                </motion.p>
            </div>
        </div>
    );
}
