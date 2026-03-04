"use client";

import Link from "next/link";
import { mockProducts } from "@/data/mock/products";
import { Package, Plus, TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

// TODO: usar o supplierId real do fornecedor autenticado (Supabase)
const MY_SUPPLIER_ID = "sup-001";

function formatBRL(v: number) {
    return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default function MeusProdutosPage() {
    const myProducts = mockProducts.filter((p) =>
        p.suppliers.some((s) => s.supplierId === MY_SUPPLIER_ID)
    );

    return (
        <div className="min-h-screen bg-brand-bg-light dark:bg-slate-950 pb-28 md:max-w-5xl md:mx-auto">
            {/* Header */}
            <div className="px-4 pt-4 pb-4 flex items-center justify-between md:px-8 md:pt-6">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 dark:text-white">Meus Produtos</h1>
                    <p className="text-sm text-slate-500">{myProducts.length} produtos ativos</p>
                </div>
                <Link
                    href="/meus-produtos/novo"
                    className="flex items-center gap-1.5 bg-brand-primary text-white text-xs font-bold px-3.5 py-2.5 rounded-xl shadow-md active:scale-95 transition-transform"
                >
                    <Plus className="w-4 h-4" strokeWidth={3} />
                    Novo
                </Link>
            </div>

            {/* Product list */}
            <div className="px-4 space-y-3 md:px-8 md:space-y-0 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-4">
                {myProducts.map((product) => {
                    const myEntry = product.suppliers.find((s) => s.supplierId === MY_SUPPLIER_ID)!;
                    const rivals = product.suppliers.filter((s) => s.supplierId !== MY_SUPPLIER_ID);
                    const cheapestRival = rivals.length > 0 ? Math.min(...rivals.map((r) => r.price)) : null;
                    const isCheapest = cheapestRival === null || myEntry.price <= cheapestRival;

                    return (
                        <div key={product.id} className="bg-white dark:bg-slate-900 rounded-2xl shadow-card p-4">
                            <div className="flex gap-3">
                                <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0">
                                    <Package className="w-5 h-5 text-slate-400" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-bold text-slate-800 dark:text-white leading-tight line-clamp-1">
                                        {product.model} {product.storage}
                                    </p>
                                    <p className="text-xs text-slate-400 mt-0.5">{product.sku}</p>
                                    <div className="flex items-center gap-3 mt-2">
                                        <span className="text-sm font-black text-slate-900 dark:text-white">
                                            {formatBRL(myEntry.price)}
                                        </span>
                                        <span className="text-xs text-slate-400">
                                            Estoque: {myEntry.stock} un.
                                        </span>
                                    </div>
                                </div>
                                {cheapestRival !== null && (
                                    <div className={cn(
                                        "flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-lg h-fit flex-shrink-0",
                                        isCheapest ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-500"
                                    )}>
                                        {isCheapest
                                            ? <><TrendingDown className="w-3 h-3" /> Líder</>
                                            : <><TrendingUp className="w-3 h-3" /> Rival menor</>
                                        }
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
