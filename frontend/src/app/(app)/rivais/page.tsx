"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { TrendingDown, TrendingUp, Search, BarChart2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { fetchMyProducts, type MyProduct } from "@/services/products.service";

function formatBRL(v: number) {
    return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

type Filter = "todos" | "vencendo" | "perdendo";

export default function RivaisPage() {
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<Filter>("todos");
    const [allProducts, setAllProducts] = useState<MyProduct[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await fetchMyProducts();
            setAllProducts(data.filter((p) => p.isActive));
        } catch {
            setError("Falha ao carregar seus produtos.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { load(); }, [load]);

    const products = useMemo(() => {
        return allProducts.filter((p) =>
            search === "" ||
            p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.model.toLowerCase().includes(search.toLowerCase())
        );
    }, [allProducts, search]);

    const filtered = useMemo(() => {
        return products.filter((p) => {
            if (p.rivalCount === 0) return filter === "todos";
            if (filter === "vencendo") return p.isCheapest;
            if (filter === "perdendo") return !p.isCheapest;
            return true;
        });
    }, [products, filter]);

    const tabs: { key: Filter; label: string }[] = [
        { key: "todos", label: "Todos" },
        { key: "vencendo", label: "🟢 Vencendo" },
        { key: "perdendo", label: "🔴 Perdendo" },
    ];

    return (
        <div className="min-h-screen bg-brand-bg-light dark:bg-slate-950 pb-28 md:max-w-5xl md:mx-auto">
            {/* Header */}
            <div className="px-4 pt-4 pb-3 md:px-8 md:pt-6">
                <div className="flex items-center gap-2 mb-1">
                    <BarChart2 className="w-5 h-5 text-brand-primary" />
                    <h1 className="text-2xl font-black text-slate-900 dark:text-white">Análise de Rivais</h1>
                </div>
                <p className="text-sm text-slate-500">Compare seus preços com os concorrentes</p>
            </div>

            {/* Search */}
            <div className="px-4 pb-3 md:px-8">
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Buscar produto..."
                        className="w-full bg-white dark:bg-slate-900 rounded-2xl pl-11 pr-4 py-3.5 text-sm shadow-card focus:outline-none focus:ring-2 focus:ring-brand-primary/30 placeholder:text-slate-400"
                    />
                </div>
            </div>

            {/* Filter tabs */}
            <div className="flex gap-2 px-4 pb-4 overflow-x-auto no-scrollbar md:px-8">
                {tabs.map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => setFilter(tab.key)}
                        className={cn(
                            "flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all",
                            filter === tab.key
                                ? "bg-brand-primary text-white shadow-sm"
                                : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                        )}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Loading */}
            {loading && (
                <div className="flex justify-center py-20">
                    <Loader2 className="w-8 h-8 text-brand-primary animate-spin" />
                </div>
            )}

            {/* Error */}
            {error && !loading && (
                <div className="px-4 md:px-8">
                    <div className="bg-red-50 dark:bg-red-950/30 text-red-600 text-sm p-4 rounded-2xl text-center">
                        {error}
                        <button onClick={load} className="block mx-auto mt-2 text-xs font-bold underline">
                            Tentar novamente
                        </button>
                    </div>
                </div>
            )}

            {/* Cards */}
            {!loading && !error && (
                <div className="px-4 space-y-3 md:px-8 md:space-y-0 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-4">
                    {filtered.map((product) => {
                        const diff = product.cheapestRival !== null
                            ? product.price - product.cheapestRival
                            : 0;
                        const diffPct = product.cheapestRival
                            ? ((diff / product.cheapestRival) * 100).toFixed(1)
                            : "0";

                        return (
                            <div key={product.id} className="bg-white dark:bg-slate-900 rounded-2xl shadow-card p-4">
                                {/* Product title + status */}
                                <div className="flex items-start justify-between gap-2 mb-3">
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-bold text-slate-800 dark:text-white leading-tight line-clamp-2">
                                            {product.name}
                                        </p>
                                        <p className="text-xs text-slate-400 mt-0.5">{product.sku}</p>
                                    </div>
                                    <div className={cn(
                                        "flex items-center gap-1 text-[11px] font-black px-2.5 py-1.5 rounded-xl flex-shrink-0",
                                        product.isCheapest
                                            ? "bg-emerald-50 text-emerald-600"
                                            : "bg-red-50 text-red-500"
                                    )}>
                                        {product.isCheapest
                                            ? <><TrendingDown className="w-3 h-3" /> Mais barato</>
                                            : <><TrendingUp className="w-3 h-3" /> +{diffPct}%</>
                                        }
                                    </div>
                                </div>

                                {/* Price comparison */}
                                <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3 space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-semibold text-brand-primary">Meu preço</span>
                                        <span className="text-sm font-black text-slate-900 dark:text-white">
                                            {formatBRL(product.price)}
                                        </span>
                                    </div>

                                    {product.cheapestRival !== null && (
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs text-slate-500">Rival mais barato</span>
                                            <span className={cn(
                                                "text-xs font-bold",
                                                product.cheapestRival < product.price ? "text-red-500" : "text-slate-400"
                                            )}>
                                                {formatBRL(product.cheapestRival)}
                                            </span>
                                        </div>
                                    )}

                                    {product.rivalCount === 0 && (
                                        <p className="text-xs text-slate-400 text-center py-1">Sem concorrentes cadastrados</p>
                                    )}
                                </div>

                                {/* Stock info */}
                                <p className="text-xs text-slate-400 mt-2">
                                    Seu estoque: <span className="font-semibold text-slate-600 dark:text-slate-300">{product.stock} un.</span>
                                    {!product.isCheapest && product.cheapestRival !== null && (
                                        <span className="ml-2 text-red-400">
                                            — rival mais barato em {formatBRL(Math.abs(diff))}
                                        </span>
                                    )}
                                    {product.rivalCount > 0 && (
                                        <span className="ml-2">· {product.rivalCount} rival{product.rivalCount > 1 ? "is" : ""}</span>
                                    )}
                                </p>
                            </div>
                        );
                    })}

                    {filtered.length === 0 && (
                        <div className="text-center py-16 col-span-full">
                            <BarChart2 className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                            <p className="text-sm text-slate-400">Nenhum produto encontrado</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
