"use client";

import { useEffect, useState } from "react";
import { useCartStore } from "@/store/cartStore";
import QuantityStepper from "@/components/shared/QuantityStepper";
import Image from "next/image";
import Link from "next/link";
import { ShoppingCart, Trash2, Package, AlertTriangle, TrendingUp, Loader2 } from "lucide-react";
import { apiCreateOrder } from "@/services/orders.service";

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
    const { items, totalAmount, totalItems, loading, synced, loadCart, updateQty, removeItem } =
        useCartStore();
    const [submitting, setSubmitting] = useState<string | null>(null); // supplierId currently submitting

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
            <div className="flex flex-col items-center justify-center gap-4 py-20 px-6 text-center">
                <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                    <ShoppingCart className="w-7 h-7 text-slate-400" />
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Carrinho vazio</h2>
                <p className="text-sm text-slate-500 max-w-xs">
                    Adicione produtos do cat\u00e1logo para montar seu pedido.
                </p>
                <Link
                    href="/catalogo"
                    className="mt-2 px-5 py-2.5 rounded-xl bg-brand-primary text-white text-sm font-semibold active:scale-95 transition-transform"
                >
                    Explorar Cat\u00e1logo
                </Link>
            </div>
        );
    }

    // Group items by supplier
    const bySupplier = items.reduce<
        Record<string, { supplierId: string; supplierName: string; items: typeof items }>
    >((acc, item) => {
        if (!acc[item.supplierId]) {
            acc[item.supplierId] = { supplierId: item.supplierId, supplierName: item.supplierName, items: [] };
        }
        acc[item.supplierId].items.push(item);
        return acc;
    }, {});

    async function handleCloseOrder(supplierId: string, supplierItems: typeof items) {
        setSubmitting(supplierId);
        try {
            const result = await apiCreateOrder({
                supplierId,
                items: supplierItems.map((i) => ({
                    supplierProductId: i.supplierProductId,
                    quantity: i.quantity,
                })),
            });
            // Cart for this supplier was cleared by the backend — reload
            await loadCart();
            // Open WhatsApp
            window.open(result.waUrl, "_blank");
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Erro ao fechar pedido";
            alert(msg);
        } finally {
            setSubmitting(null);
        }
    }

    return (
        <div className="min-h-screen bg-brand-bg-light dark:bg-slate-950 pb-40 md:pb-8 md:max-w-3xl md:mx-auto">
            {/* Header */}
            <div className="px-4 pt-4 pb-2 md:px-8 md:pt-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-black text-slate-900 dark:text-white">Meu Carrinho</h1>
                        <p className="text-sm text-slate-500">
                            {totalItems} {totalItems === 1 ? "produto" : "produtos"} \u2022 {formatBRL(totalAmount)} total
                        </p>
                    </div>
                </div>
            </div>

            {/* Supplier groups */}
            <div className="px-4 space-y-6 mt-2 md:px-8">
                {Object.values(bySupplier).map((group) => {
                    const groupSubtotal = group.items.reduce((a, i) => a + i.subtotal, 0);
                    const isSubmitting = submitting === group.supplierId;
                    const hasUnavailable = group.items.some((i) => i.unavailable);

                    return (
                        <div key={group.supplierId}>
                            {/* Supplier header */}
                            <div className="flex items-center justify-between mb-2 px-1">
                                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                                    {group.supplierName}
                                </p>
                                <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                                    {formatBRL(groupSubtotal)}
                                </p>
                            </div>

                            {/* Items */}
                            <div className="space-y-3">
                                {group.items.map((item) => (
                                    <div
                                        key={item.id}
                                        className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-card"
                                    >
                                        <div className="flex gap-3">
                                            <div className="w-14 h-14 rounded-xl bg-slate-100 dark:bg-slate-800 flex-shrink-0 overflow-hidden flex items-center justify-center">
                                                {item.productImages[0] ? (
                                                    <Image
                                                        src={item.productImages[0]}
                                                        alt={item.productName}
                                                        width={56}
                                                        height={56}
                                                        className="object-contain"
                                                    />
                                                ) : (
                                                    <Package className="w-6 h-6 text-slate-400" />
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-semibold text-slate-900 dark:text-white leading-tight line-clamp-2">
                                                    {item.productName}
                                                </p>
                                                <p className="text-xs text-slate-400 mt-0.5">
                                                    {formatBRL(item.unitPrice)} / un.
                                                </p>
                                                <div className="flex flex-wrap gap-1 mt-1.5">
                                                    {item.priceChanged && (
                                                        <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-amber-600 bg-amber-50 dark:bg-amber-900/30 dark:text-amber-400 px-1.5 py-0.5 rounded-full">
                                                            <TrendingUp className="w-3 h-3" />
                                                            Pre\u00e7o atualizado
                                                        </span>
                                                    )}
                                                    {item.unavailable && (
                                                        <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-red-600 bg-red-50 dark:bg-red-900/30 dark:text-red-400 px-1.5 py-0.5 rounded-full">
                                                            <AlertTriangle className="w-3 h-3" />
                                                            Indispon\u00edvel
                                                        </span>
                                                    )}
                                                </div>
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
                                                max={item.stock > 0 ? item.stock : 1}
                                                disabled={item.unavailable}
                                            />
                                            <span className="text-base font-black text-slate-900 dark:text-white">
                                                {formatBRL(item.subtotal)}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Close order CTA per supplier */}
                            <button
                                onClick={() => handleCloseOrder(group.supplierId, group.items)}
                                disabled={isSubmitting || hasUnavailable}
                                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-whatsapp text-white py-3 font-bold text-sm shadow-md active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                                {isSubmitting ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                    </svg>
                                )}
                                Fechar pedido com {group.supplierName}
                            </button>

                            {hasUnavailable && (
                                <p className="mt-1.5 text-center text-[11px] text-red-500">
                                    Remova os itens indispon\u00edveis antes de fechar o pedido
                                </p>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Sticky total */}
            <div className="fixed bottom-16 left-0 right-0 z-20 px-4 pb-2 md:static md:bottom-auto md:mt-6 md:px-8 md:pb-4">
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-premium px-4 py-3 max-w-lg mx-auto md:max-w-none flex items-center justify-between">
                    <span className="text-sm text-slate-500 font-medium">Total estimado</span>
                    <span className="text-xl font-black text-slate-900 dark:text-white">
                        {formatBRL(totalAmount)}
                    </span>
                </div>
            </div>
        </div>
    );
}
