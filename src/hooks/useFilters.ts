"use client";

import { useState, useCallback } from "react";
import { ProductCategory } from "@/types/product";

export interface FilterState {
    category: ProductCategory | "todos";
    brands: string[];
    models: string[];
    storages: string[];
    colors: string[];
    supplierIds: string[];
    priceMin: number;
    priceMax: number;
    conditions: string[];
    searchQuery: string;
}

const DEFAULT_FILTERS: FilterState = {
    category: "todos",
    brands: [],
    models: [],
    storages: [],
    colors: [],
    supplierIds: [],
    priceMin: 0,
    priceMax: 20000,
    conditions: [],
    searchQuery: "",
};

export function useFilters() {
    const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
    const [activeCount, setActiveCount] = useState(0);

    const updateFilter = useCallback(
        <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
            setFilters((prev) => {
                const updated = { ...prev, [key]: value };
                // Count active non-default filters
                let count = 0;
                if (updated.category !== "todos") count++;
                if (updated.brands.length > 0) count++;
                if (updated.models.length > 0) count++;
                if (updated.storages.length > 0) count++;
                if (updated.colors.length > 0) count++;
                if (updated.supplierIds.length > 0) count++;
                if (updated.conditions.length > 0) count++;
                if (updated.priceMin > 0 || updated.priceMax < 20000) count++;
                if (updated.searchQuery) count++;
                setActiveCount(count);
                return updated;
            });
        },
        []
    );

    const toggleArrayFilter = useCallback(
        <K extends keyof FilterState>(key: K, value: string) => {
            setFilters((prev) => {
                const arr = prev[key] as string[];
                const updated = {
                    ...prev,
                    [key]: arr.includes(value)
                        ? arr.filter((v) => v !== value)
                        : [...arr, value],
                };
                return updated;
            });
        },
        []
    );

    const resetFilters = useCallback(() => {
        setFilters(DEFAULT_FILTERS);
        setActiveCount(0);
    }, []);

    return {
        filters,
        activeCount,
        updateFilter,
        toggleArrayFilter,
        resetFilters,
    };
}
