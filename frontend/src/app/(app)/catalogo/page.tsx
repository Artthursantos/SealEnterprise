"use client";

import { useState, useMemo } from "react";
import SearchBar from "@/components/catalog/SearchBar";
import CategoryPills from "@/components/catalog/CategoryPills";
import ProductCard from "@/components/catalog/ProductCard";
import FilterBottomSheet, {
    FilterSidebar,
    type FilterState,
} from "@/components/catalog/FilterBottomSheet";
import ProductDetailSheet from "@/components/catalog/ProductDetailSheet";
import { mockProducts } from "@/data/mock/products";
import type { Product, ProductCategory } from "@/types/product";

const DEFAULT_FILTERS: FilterState = {
    brands: [],
    models: [],
    storages: [],
    supplierIds: [],
    priceMin: 0,
    priceMax: 99999,
};

export default function CatalogoPage() {
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState<ProductCategory | "all">("all");
    const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
    const [filterOpen, setFilterOpen] = useState(false);
    const [selected, setSelected] = useState<Product | null>(null);

    const filtered = useMemo(() => {
        return mockProducts.filter((p) => {
            if (category !== "all" && p.category !== category) return false;
            if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
            if (filters.brands.length && !filters.brands.includes(p.brand)) return false;
            if (filters.models.length && !filters.models.includes(p.model)) return false;
            if (filters.storages.length && !filters.storages.includes(p.storage)) return false;
            if (
                filters.supplierIds.length &&
                !p.suppliers.some((s) => filters.supplierIds.includes(s.supplierId))
            )
                return false;
            const best = p.suppliers.find((s) => s.isBestPrice) ?? p.suppliers[0];
            if (best && (best.price < filters.priceMin || best.price > filters.priceMax)) return false;
            return true;
        });
    }, [search, category, filters]);

    const activeFilterCount = [
        filters.brands.length,
        filters.models.length,
        filters.storages.length,
        filters.supplierIds.length,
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
                <CategoryPills active={category} onChange={setCategory} />
            </div>

            {/* Desktop: filter sidebar + products | Mobile: products only */}
            <div className="md:flex md:items-start">
                {/* Desktop filter sidebar */}
                <div className="hidden md:block w-72 flex-shrink-0 sticky top-28 h-[calc(100vh-7rem)] overflow-y-auto border-r border-slate-100 dark:border-slate-800">
                    <FilterSidebar
                        filters={filters}
                        onApply={(f) => setFilters(f)}
                    />
                </div>

                {/* Product grid */}
                <main className="px-4 pt-4 pb-6 md:flex-1 md:px-6">
                    {filtered.length === 0 ? (
                        <div className="text-center py-20">
                            <p className="text-slate-400 text-sm font-medium">Nenhum produto encontrado.</p>
                            <button
                                onClick={() => {
                                    setSearch("");
                                    setCategory("all");
                                    setFilters(DEFAULT_FILTERS);
                                }}
                                className="mt-3 text-brand-primary text-sm font-semibold"
                            >
                                Limpar filtros
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-4 md:space-y-0 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-4">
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
            </div>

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
