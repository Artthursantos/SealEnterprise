"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useCartStore } from "@/store/cartStore";
import QuantityStepper from "@/components/shared/QuantityStepper";
import Link from "next/link";
import { ShoppingCart, Trash2, Package, Loader2, CheckCircle } from "lucide-react";
import { createOrder } from "@/services/orders.service";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function formatBRL(v: number) {
    return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function CartSkeleton() {
    return (
        <div className="px-4 space-y-3 mt-2 md:px-8 animate-pulse">
            {[1, 2, 3].map((n) => (
                <div key={n} className="bg-white dark:bg-slate-900 rounded-2xl p-4 h-28">
                    <div className="flex gap-3">
                        <div className="w-14 h-14 rounded-xl bg-slate-200 dark:bg-slate-700 flex-shrink-0" />
                        <div className="flex-1 space-y-2 py-1">
                            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
                            <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}

export default function CarrinhoPage() {
    const router = useRouter();
    const prefersReduced = useReducedMotion();
    const { items, totalAmount, totalItems, loading, synced, loadCart, updateQty, removeItem } =
        useCartStore();
    const [submitting, setSubmitting] = useState(false);
    const hasMissingPrice = items.some((i) => i.product.price == null);

    useEffect(() => {
        if (!synced) loadCart();
    }, [synced, loadCart]);

    if (!synced || loading) {
        return (
            <div className="min-h-screen bg-brand-bg-light dark:bg-slate-950 pb-40 md:pb-8 md:max-w-3xl md:mx-auto">
                <div className="px-4 pt-4 pb-2 md:px-8 md:pt-6">
                    <h1 className="text-2xl font-black text-slate-900 dark:text-white">Meu Carrinho</h1>
                </div>
                <CartSkeleton />
            </div>
        );
    }

    if (items.length === 0) {
        return (
            <motion.div initial={prefersReduced ? {} : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="flex flex-col items-center justify-center gap-4 py-20 px-6 text-center">
                <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                    <ShoppingCart className="w-7 h-7 text-slate-400" />
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Carrinho vazio</h2>
                <p className="text-sm text-slate-500 max-w-xs">
                    Adicione produtos do catálogo para montar seu pedido.
                </p>
                <Link
                    href="/catalogo"
                    className="mt-2 px-5 py-2.5 rounded-xl bg-brand-primary text-white text-sm font-semibold active:scale-95 transition-transform"
                >
                    Explorar Catálogo
                </Link>
            </motion.div>
        );
    }

    async function handleFinalize() {
        if (hasMissingPrice) {
            alert("Alguns itens estão sem preço (aguardando aprovação ou tabela por UF). Remova-os do carrinho para finalizar.");
            return;
        }
        setSubmitting(true);
        try {
            const { order } = await createOrder({
                items: items.map((i) => ({
                    productId: i.productId,
                    productName: i.product.name,
                    quantity: i.quantity,
                    unitPrice: i.product.price!,
                    sku: i.product.sku,
                })),
            });
            // Sync local cart state (DB cart already cleared by createOrder)
            useCartStore.setState({ items: [], totalItems: 0, totalAmount: 0 });
            router.push(`/pedidos/${order.id}`);
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Erro ao fechar pedido";
            alert(msg);
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="min-h-screen bg-brand-bg-light dark:bg-slate-950 pb-40 md:pb-8 md:max-w-3xl md:mx-auto">
            {/* Header */}
            <motion.div initial={prefersReduced ? {} : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="px-4 pt-4 pb-2 md:px-8 md:pt-6">
                <h1 className="text-2xl font-black text-slate-900 dark:text-white">Meu Carrinho</h1>
                <p className="text-sm text-slate-500">
                    {totalItems} {totalItems === 1 ? "produto" : "produtos"} · {formatBRL(totalAmount)} total
                </p>
            </motion.div>

            {/* Items */}
            <div className="px-4 space-y-3 mt-2 md:px-8">
                <AnimatePresence mode="popLayout">
                    {items.map((item, index) => (
                        <motion.div
                            key={item.id}
                            layout
                            initial={prefersReduced ? {} : { opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={prefersReduced ? {} : { opacity: 0, x: -40, transition: { duration: 0.3 } }}
                            transition={{ duration: 0.4, ease: EASE, delay: index * 0.08 }}
                            className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-card"
                        >
                            <div className="flex gap-3">
                                <div className="w-14 h-14 rounded-xl bg-slate-100 dark:bg-slate-800 flex-shrink-0 overflow-hidden flex items-center justify-center">
                                    {item.product.imageUrl ? (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img
                                            src={item.product.imageUrl}
                                            alt={item.product.name}
                                            className="w-14 h-14 object-contain"
                                        />
                                    ) : (
                                        <Package className="w-6 h-6 text-slate-400" />
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-slate-900 dark:text-white leading-tight line-clamp-2">
                                        {item.product.name}
                                    </p>
                                    <p className="text-xs text-slate-400 mt-0.5">
                                        {item.product.price != null ? formatBRL(item.product.price) : "—"} / un.
                                    </p>
                                    {item.product.stock > 0 && item.product.stock < 5 && (
                                        <span className="inline-block mt-1 text-[10px] font-semibold text-amber-600 bg-amber-50 dark:bg-amber-900/30 dark:text-amber-400 px-1.5 py-0.5 rounded-full">
                                            Últimas unidades
                                        </span>
                                    )}
                                </div>
                                <button
                                    onClick={() => removeItem(item.id)}
                                    className="text-slate-300 hover:text-red-400 transition-colors flex-shrink-0 mt-0.5"
                                    aria-label="Remover item"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                            <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                                <QuantityStepper
                                    value={item.quantity}
                                    onChange={(qty) => updateQty(item.id, qty)}
                                    min={1}
                                    max={item.product.stock > 0 ? item.product.stock : 99}
                                />
                                <span className="text-base font-black text-slate-900 dark:text-white">
                                    {item.product.price != null ? formatBRL(item.product.price * item.quantity) : "—"}
                                </span>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {/* Sticky footer */}
            <div className="fixed bottom-14 left-0 right-0 z-20 px-4 pb-2 md:static md:bottom-auto md:mt-6 md:px-8 md:pb-4">
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-premium px-4 py-3 max-w-lg mx-auto md:max-w-none">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-sm text-slate-500 font-medium">Total</span>
                        <span className="text-xl font-black text-slate-900 dark:text-white">
                            {formatBRL(totalAmount)}
                        </span>
                    </div>
                    <button
                        onClick={handleFinalize}
                        disabled={submitting || hasMissingPrice}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-primary hover:bg-brand-primary-hover text-white py-3.5 font-bold text-sm shadow-md active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {submitting ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <CheckCircle className="w-4 h-4" />
                        )}
                        Confirmar Pedido
                    </button>
                </div>
            </div>
        </div>
    );
}
