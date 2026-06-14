"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import SearchBar from "@/components/catalog/SearchBar";
import ProductCard from "@/components/catalog/ProductCard";
import FilterBottomSheet, {
    InlineFilterBar,
    type FilterState,
    matchesModelFilter,
    getBrandMatches,
} from "@/components/catalog/FilterBottomSheet";
import ProductDetailSheet from "@/components/catalog/ProductDetailSheet";
import { fetchProducts } from "@/services/products.service";
import type { Product } from "@/types/product";
import { cn } from "@/lib/utils";

const DEFAULT_FILTERS: FilterState = {
    brands: [],
    models: [],
    storages: [],
    conditions: [],
    priceMin: 0,
    priceMax: 99999,
};

const PAGE_SIZE = 40;

const CONDITION_PRIORITY: Record<string, number> = {
    novo: 0,
    seminovo_ouro: 1,
    seminovo_prata: 2,
    seminovo_bat70: 3,
};

export default function CatalogoPage() {
    const [search, setSearch] = useState("");
    const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
    const [filterOpen, setFilterOpen] = useState(false);
    const [selected, setSelected] = useState<Product | null>(null);
    const prefersReduced = useReducedMotion();

    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(0);

    // Fetch all products matching server-side filters (search + price)
    const loadProducts = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetchProducts({
                search: search || undefined,
                minPrice: filters.priceMin > 0 ? filters.priceMin : undefined,
                maxPrice: filters.priceMax < 99999 ? filters.priceMax : undefined,
                limit: 1000,
                offset: 0,
            });
            setProducts(res.products);
        } catch {
            setError("Não foi possível carregar os produtos. Tente novamente.");
        } finally {
            setLoading(false);
        }
    }, [search, filters.priceMin, filters.priceMax]);

    useEffect(() => {
        const timer = setTimeout(loadProducts, search ? 400 : 0);
        return () => clearTimeout(timer);
    }, [loadProducts, search]);

    // Reset page when filters change
    useEffect(() => {
        setPage(0);
    }, [filters, search]);

    // Apply client-side filters (brand / model / storage / condition) + priority sort
    const filtered = useMemo(() => {
        const result = products.filter((p) => {
            if (filters.brands.length) {
                const matchBrands = getBrandMatches(filters.brands);
                if (!matchBrands.includes(p.brand)) return false;
            }
            if (!matchesModelFilter(p.model, filters.models)) return false;
            if (filters.storages.length && !filters.storages.includes(p.storage ?? "")) return false;
            if (filters.conditions.length && !filters.conditions.includes(p.condition)) return false;
            return true;
        });

        return result.sort((a, b) => {
            // 1. Products with images first
            const imgA = a.imageUrl ? 0 : 1;
            const imgB = b.imageUrl ? 0 : 1;
            if (imgA !== imgB) return imgA - imgB;
            // 2. Condition priority: novo > seminovo_ouro > seminovo_prata > seminovo_bat70
            const condA = CONDITION_PRIORITY[a.condition] ?? 99;
            const condB = CONDITION_PRIORITY[b.condition] ?? 99;
            if (condA !== condB) return condA - condB;
            // 3. Price descending (premium first)
            const priceA = a.price ?? -1;
            const priceB = b.price ?? -1;
            return priceB - priceA;
        });
    }, [products, filters.brands, filters.models, filters.storages, filters.conditions]);

    // Paginate client-side
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const currentPage = Math.min(page, totalPages - 1);
    const paged = filtered.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);

    const activeFilterCount = [
        filters.brands.length,
        filters.models.length,
        filters.storages.length,
        filters.conditions.length,
    ].reduce((a, b) => a + b, 0);

    return (
        <>
            {/* Sticky sub-header */}
            <div className="sticky top-0 z-10 bg-white/80 dark:bg-brand-bg-dark/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-800 pt-2">
                <SearchBar
                    value={search}
                    onChange={setSearch}
                    onFilterClick={() => setFilterOpen(true)}
                    filterCount={activeFilterCount}
                />
                <InlineFilterBar filters={filters} onApply={(f) => setFilters(f)} />
            </div>

            {/* Product grid */}
            <main className="px-4 pt-4 pb-6 max-w-7xl mx-auto">
                {loading ? (
                    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {Array.from({ length: 8 }).map((_, i) => (
                            <div
                                key={i}
                                className="h-52 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse"
                            />
                        ))}
                    </div>
                ) : error ? (
                    <div className="text-center py-20">
                        <p className="text-red-400 text-sm font-medium">{error}</p>
                        <button
                            onClick={loadProducts}
                            className="mt-3 text-brand-primary text-sm font-semibold"
                        >
                            Tentar novamente
                        </button>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="text-center py-20">
                        <p className="text-slate-400 text-sm font-medium">Nenhum produto encontrado.</p>
                        <button
                            onClick={() => {
                                setSearch("");
                                setFilters(DEFAULT_FILTERS);
                            }}
                            className="mt-3 text-brand-primary text-sm font-semibold"
                        >
                            Limpar filtros
                        </button>
                    </div>
                ) : (
                    <>
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentPage}
                                initial={prefersReduced ? {} : { opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={prefersReduced ? {} : { opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
                            >
                                {paged.map((product, i) => (
                                    <motion.div
                                        key={product.id}
                                        initial={prefersReduced ? {} : { opacity: 0, y: 14 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true, margin: "-24px" }}
                                        transition={{
                                            duration: 0.3,
                                            delay: Math.min(i % 8, 5) * 0.04,
                                            ease: [0.22, 1, 0.36, 1],
                                        }}
                                    >
                                        <ProductCard
                                            product={product}
                                            onClick={() => setSelected(product)}
                                        />
                                    </motion.div>
                                ))}
                            </motion.div>
                        </AnimatePresence>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="pt-6 pb-2 space-y-3">
                                {/* Previous / Next buttons */}
                                <div className="flex items-center justify-center gap-3">
                                    <button
                                        onClick={() => {
                                            setPage(Math.max(0, currentPage - 1));
                                            window.scrollTo({ top: 0, behavior: "smooth" });
                                        }}
                                        disabled={currentPage === 0}
                                        className={cn(
                                            "flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold transition-all active:scale-95",
                                            currentPage === 0
                                                ? "bg-slate-100 dark:bg-slate-800 text-slate-300 dark:text-slate-600 cursor-not-allowed"
                                                : "bg-brand-primary/10 text-brand-primary hover:bg-brand-primary/20"
                                        )}
                                    >
                                        ← Anterior
                                    </button>

                                    <span className="text-sm font-semibold text-slate-500 dark:text-slate-400 min-w-[80px] text-center">
                                        {currentPage + 1} de {totalPages}
                                    </span>

                                    <button
                                        onClick={() => {
                                            setPage(Math.min(totalPages - 1, currentPage + 1));
                                            window.scrollTo({ top: 0, behavior: "smooth" });
                                        }}
                                        disabled={currentPage >= totalPages - 1}
                                        className={cn(
                                            "flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold transition-all active:scale-95",
                                            currentPage >= totalPages - 1
                                                ? "bg-slate-100 dark:bg-slate-800 text-slate-300 dark:text-slate-600 cursor-not-allowed"
                                                : "bg-brand-primary/10 text-brand-primary hover:bg-brand-primary/20"
                                        )}
                                    >
                                        Próximo →
                                    </button>
                                </div>

                                {/* Dot indicators */}
                                <div className="flex items-center justify-center gap-1.5">
                                    {Array.from({ length: totalPages }).map((_, i) => {
                                        const show =
                                            totalPages <= 7 ||
                                            i === 0 ||
                                            i === totalPages - 1 ||
                                            Math.abs(i - currentPage) <= 1;
                                        const isGap =
                                            !show &&
                                            (i === 1 || i === totalPages - 2);

                                        if (!show && !isGap) return null;

                                        if (isGap) {
                                            return (
                                                <span
                                                    key={i}
                                                    className="w-1.5 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700"
                                                />
                                            );
                                        }

                                        return (
                                            <button
                                                key={i}
                                                onClick={() => {
                                                    setPage(i);
                                                    window.scrollTo({ top: 0, behavior: "smooth" });
                                                }}
                                                className={cn(
                                                    "rounded-full transition-all",
                                                    i === currentPage
                                                        ? "w-6 h-2.5 bg-brand-primary"
                                                        : "w-2.5 h-2.5 bg-slate-300 dark:bg-slate-600 hover:bg-slate-400 dark:hover:bg-slate-500"
                                                )}
                                                aria-label={`Página ${i + 1}`}
                                            />
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        <p className="text-center text-xs text-slate-400 pb-4">
                            {filtered.length} produto{filtered.length !== 1 ? "s" : ""}
                        </p>
                    </>
                )}
            </main>

            <FilterBottomSheet
                open={filterOpen}
                onClose={() => setFilterOpen(false)}
                filters={filters}
                onApply={(f) => setFilters(f)}
                resultCount={filtered.length}
            />

            <ProductDetailSheet
                product={selected}
                open={!!selected}
                onClose={() => setSelected(null)}
            />
        </>
    );
}
