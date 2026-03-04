"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Package, Plus, TrendingUp, TrendingDown, Minus, Loader2 } from "lucide-react";
import { fetchMyProducts, type MyProduct } from "@/services/products.service";

function formatBRL(v: number) {
    return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default function MyProductsWidget() {
    const [products, setProducts] = useState<MyProduct[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMyProducts()
            .then((data) => setProducts(data.filter((p) => p.isActive).slice(0, 5)))
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <section className="mt-6 px-5 md:mt-0 md:px-0 flex justify-center py-8">
                <Loader2 className="w-6 h-6 text-brand-primary animate-spin" />
            </section>
        );
    }

    return (
        <section className="mt-6 px-5 md:mt-0 md:px-0">
            <div className="flex items-center justify-between mb-3">
                <h2 className="text-xl font-bold tracking-tight">Meus Produtos</h2>
                <Link href="/meus-produtos" className="text-xs font-semibold text-brand-primary hover:underline">
                    Ver todos →
                </Link>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-card border border-slate-50 dark:border-slate-800 overflow-hidden divide-y divide-slate-50 dark:divide-slate-800">
                {products.map((product) => (
                    <div key={product.id} className="px-4 py-3.5 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0 overflow-hidden">
                            {product.image ? (
                                <img src={product.image} alt={product.name} className="w-full h-full object-cover rounded-xl" />
                            ) : (
                                <Package className="w-5 h-5 text-slate-400" />
                            )}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-slate-800 dark:text-white leading-tight line-clamp-1">
                                {product.name}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5">
                                {formatBRL(product.price)} · Estoque: {product.stock} un.
                            </p>
                        </div>
                        {product.cheapestRival !== null && (
                            <div className={`flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-lg flex-shrink-0 ${product.isCheapest ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-500"}`}>
                                {product.isCheapest ? <TrendingDown className="w-3 h-3" /> : <TrendingUp className="w-3 h-3" />}
                                {product.isCheapest ? "Mais barato" : `+${formatBRL(product.price - product.cheapestRival)}`}
                            </div>
                        )}
                        {product.cheapestRival === null && (
                            <div className="flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-lg bg-slate-100 text-slate-500 flex-shrink-0">
                                <Minus className="w-3 h-3" />
                                Sem rivais
                            </div>
                        )}
                    </div>
                ))}

                {products.length === 0 && (
                    <div className="px-4 py-6 text-center text-sm text-slate-400">
                        Nenhum produto cadastrado ainda
                    </div>
                )}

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
