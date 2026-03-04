"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Package, Plus, TrendingDown, TrendingUp, Loader2, RefreshCw, ToggleLeft, ToggleRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { fetchMyProducts, updateMyProduct, deleteMyProduct, type MyProduct } from "@/services/products.service";

function formatBRL(v: number) {
    return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default function MeusProdutosPage() {
    const [products, setProducts] = useState<MyProduct[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await fetchMyProducts();
            setProducts(data);
        } catch {
            setError("Não foi possível carregar seus produtos. Tente novamente.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { load(); }, [load]);

    async function handleToggleActive(product: MyProduct) {
        const newActive = !product.isActive;
        try {
            if (newActive) {
                await updateMyProduct(product.id, { isActive: true });
            } else {
                await deleteMyProduct(product.id);
            }
            setProducts((prev) =>
                prev.map((p) => (p.id === product.id ? { ...p, isActive: newActive } : p))
            );
        } catch {
            load();
        }
    }

    const activeProducts = products.filter((p) => p.isActive);
    const inactiveProducts = products.filter((p) => !p.isActive);

    return (
        <div className="min-h-screen bg-brand-bg-light dark:bg-slate-950 pb-28 md:max-w-5xl md:mx-auto">
            {/* Header */}
            <div className="px-4 pt-4 pb-4 flex items-center justify-between md:px-8 md:pt-6">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 dark:text-white">Meus Produtos</h1>
                    <p className="text-sm text-slate-500">
                        {activeProducts.length} ativo{activeProducts.length !== 1 ? "s" : ""}
                        {inactiveProducts.length > 0 && (
                            <span className="text-slate-400"> · {inactiveProducts.length} inativo{inactiveProducts.length !== 1 ? "s" : ""}</span>
                        )}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={load}
                        disabled={loading}
                        className="p-2.5 rounded-xl bg-white dark:bg-slate-900 shadow-card active:scale-95 transition-transform"
                        title="Atualizar"
                    >
                        <RefreshCw className={cn("w-4 h-4 text-slate-500", loading && "animate-spin")} />
                    </button>
                    <Link
                        href="/meus-produtos/novo"
                        className="flex items-center gap-1.5 bg-brand-primary text-white text-xs font-bold px-3.5 py-2.5 rounded-xl shadow-md active:scale-95 transition-transform"
                    >
                        <Plus className="w-4 h-4" strokeWidth={3} />
                        Novo
                    </Link>
                </div>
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
                    <div className="bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 text-sm p-4 rounded-2xl text-center">
                        {error}
                        <button onClick={load} className="block mx-auto mt-2 text-xs font-bold underline">
                            Tentar novamente
                        </button>
                    </div>
                </div>
            )}

            {/* Empty state */}
            {!loading && !error && products.length === 0 && (
                <div className="px-4 md:px-8">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-card p-8 text-center">
                        <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                        <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
                            Nenhum produto cadastrado
                        </p>
                        <p className="text-xs text-slate-400 mt-1">
                            Comece adicionando seu primeiro produto ao catálogo.
                        </p>
                        <Link
                            href="/meus-produtos/novo"
                            className="inline-flex items-center gap-1.5 mt-4 bg-brand-primary text-white text-xs font-bold px-4 py-2.5 rounded-xl"
                        >
                            <Plus className="w-4 h-4" strokeWidth={3} />
                            Cadastrar primeiro produto
                        </Link>
                    </div>
                </div>
            )}

            {/* Product list */}
            {!loading && !error && products.length > 0 && (
                <div className="px-4 space-y-3 md:px-8 md:space-y-0 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-4">
                    {products.map((product) => (
                        <div
                            key={product.id}
                            className={cn(
                                "bg-white dark:bg-slate-900 rounded-2xl shadow-card p-4",
                                !product.isActive && "opacity-60"
                            )}
                        >
                            <div className="flex gap-3">
                                <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0 overflow-hidden">
                                    {product.image ? (
                                        <img
                                            src={product.image}
                                            alt={product.name}
                                            className="w-full h-full object-cover rounded-xl"
                                        />
                                    ) : (
                                        <Package className="w-5 h-5 text-slate-400" />
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-bold text-slate-800 dark:text-white leading-tight line-clamp-1">
                                        {product.name}
                                    </p>
                                    <p className="text-xs text-slate-400 mt-0.5">{product.sku}</p>
                                    <div className="flex items-center gap-3 mt-2">
                                        <span className="text-sm font-black text-slate-900 dark:text-white">
                                            {formatBRL(product.price)}
                                        </span>
                                        <span className="text-xs text-slate-400">
                                            Estoque: {product.stock} un.
                                        </span>
                                    </div>
                                </div>
                                <div className="flex flex-col items-end gap-2 flex-shrink-0">
                                    {product.cheapestRival !== null && (
                                        <div className={cn(
                                            "flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-lg",
                                            product.isCheapest ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-500"
                                        )}>
                                            {product.isCheapest
                                                ? <><TrendingDown className="w-3 h-3" /> Líder</>
                                                : <><TrendingUp className="w-3 h-3" /> Rival menor</>
                                            }
                                        </div>
                                    )}
                                    <button
                                        onClick={() => handleToggleActive(product)}
                                        className="text-slate-400 hover:text-slate-600 transition-colors"
                                        title={product.isActive ? "Desativar" : "Reativar"}
                                    >
                                        {product.isActive
                                            ? <ToggleRight className="w-5 h-5 text-emerald-500" />
                                            : <ToggleLeft className="w-5 h-5" />
                                        }
                                    </button>
                                </div>
                            </div>
                            {product.rivalCount > 0 && (
                                <p className="text-[11px] text-slate-400 mt-2 pl-15">
                                    {product.rivalCount} rival{product.rivalCount > 1 ? "is" : ""}
                                    {product.cheapestRival !== null && (
                                        <> · Menor rival: {formatBRL(product.cheapestRival)}</>
                                    )}
                                </p>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
