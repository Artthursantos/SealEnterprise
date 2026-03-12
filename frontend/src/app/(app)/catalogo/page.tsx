"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import SearchBar from "@/components/catalog/SearchBar";
import ProductCard from "@/components/catalog/ProductCard";
import FilterBottomSheet, {
    InlineFilterBar,
    type FilterState,
    matchesModelFilter,
} from "@/components/catalog/FilterBottomSheet";
import ProductDetailSheet from "@/components/catalog/ProductDetailSheet";
import { fetchProducts } from "@/services/products.service";
import type { Product } from "@/types/product";

const DEFAULT_FILTERS: FilterState = {
    brands: [],
    models: [],
    storages: [],
    priceMin: 0,
    priceMax: 99999,
};

export default function CatalogoPage() {
    const [search, setSearch] = useState("");
    const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
    const [filterOpen, setFilterOpen] = useState(false);
    const [selected, setSelected] = useState<Product | null>(null);

    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const loadProducts = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetchProducts({
                search: search || undefined,
                minPrice: filters.priceMin > 0 ? filters.priceMin : undefined,
                maxPrice: filters.priceMax < 99999 ? filters.priceMax : undefined,
                limit: 100,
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

    // Apply multi-select filters client-side (brand / model / storage)
    const filtered = useMemo(() => {
        return products.filter((p) => {
            if (filters.brands.length && !filters.brands.includes(p.brand)) return false;
            if (!matchesModelFilter(p.model, filters.models)) return false;
            if (filters.storages.length && !filters.storages.includes(p.storage ?? "")) return false;
            return true;
        });
    }, [products, filters.brands, filters.models, filters.storages]);

    const activeFilterCount = [
        filters.brands.length,
        filters.models.length,
        filters.storages.length,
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
                    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {filtered.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                                onClick={() => setSelected(product)}
                            />
                        ))}
                    </div>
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
