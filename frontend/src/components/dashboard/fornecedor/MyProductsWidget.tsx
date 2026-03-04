"use client";

import Link from "next/link";
import { Package, Plus, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { mockProducts } from "@/data/mock/products";

// TODO: substituir pelos produtos reais do fornecedor autenticado (Supabase)
const MY_SUPPLIER_ID = "sup-001";

function formatBRL(v: number) {
    return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default function MyProductsWidget() {
    // Produtos em que sup-001 aparece como fornecedor
    const myProducts = mockProducts
        .filter((p) => p.suppliers.some((s) => s.supplierId === MY_SUPPLIER_ID))
        .slice(0, 5);

    return (
        <section className="mt-6 px-5 md:mt-0 md:px-0">
            <div className="flex items-center justify-between mb-3">
                <h2 className="text-xl font-bold tracking-tight">Meus Produtos</h2>
                <Link href="/meus-produtos" className="text-xs font-semibold text-brand-primary hover:underline">
                    Ver todos →
                </Link>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-card border border-slate-50 dark:border-slate-800 overflow-hidden divide-y divide-slate-50 dark:divide-slate-800">
                {myProducts.map((product) => {
                    const myEntry = product.suppliers.find((s) => s.supplierId === MY_SUPPLIER_ID)!;
                    const rivals = product.suppliers.filter((s) => s.supplierId !== MY_SUPPLIER_ID);
                    const cheapestRival = rivals.length > 0 ? Math.min(...rivals.map((r) => r.price)) : null;
                    const isCheapest = cheapestRival === null || myEntry.price <= cheapestRival;
                    const diff = cheapestRival !== null ? myEntry.price - cheapestRival : 0;

                    return (
                        <div key={product.id} className="px-4 py-3.5 flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0">
                                <Package className="w-5 h-5 text-slate-400" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-slate-800 dark:text-white leading-tight line-clamp-1">
                                    {product.model} {product.storage}
                                </p>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    {formatBRL(myEntry.price)} · Estoque: {myEntry.stock} un.
                                </p>
                            </div>
                            {cheapestRival !== null && (
                                <div className={`flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-lg flex-shrink-0 ${isCheapest ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-500"}`}>
                                    {isCheapest ? <TrendingDown className="w-3 h-3" /> : <TrendingUp className="w-3 h-3" />}
                                    {isCheapest ? "Mais barato" : `+${formatBRL(Math.abs(diff))}`}
                                </div>
                            )}
                            {cheapestRival === null && (
                                <div className="flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-lg bg-slate-100 text-slate-500 flex-shrink-0">
                                    <Minus className="w-3 h-3" />
                                    Sem rivais
                                </div>
                            )}
                        </div>
                    );
                })}

                {/* Add product row */}
                <Link
                    href="/meus-produtos/novo"
                    className="flex items-center gap-3 px-4 py-3.5 text-brand-primary hover:bg-brand-primary/5 transition-colors"
                >
                    <div className="w-10 h-10 rounded-xl border-2 border-dashed border-brand-primary/40 flex items-center justify-center flex-shrink-0">
                        <Plus className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-semibold">Cadastrar novo produto</span>
                </Link>
            </div>
        </section>
    );
}
