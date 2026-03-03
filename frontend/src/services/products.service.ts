import { api } from "@/lib/api";
import type { Product, ProductCategory } from "@/types/product";
import type { Supplier } from "@/types/supplier";

// ── Query types ──────────────────────────────────────────────────────────────

export interface ProductsQuery {
    category?: ProductCategory | "all";
    brand?: string;
    model?: string;
    storage?: string;
    color?: string;
    supplierId?: string;
    minPrice?: number;
    maxPrice?: number;
    inStock?: boolean;
    sort?: "price_asc" | "price_desc" | "name_asc" | "discount_desc";
    page?: number;
    limit?: number;
    search?: string;
}

export interface ProductsResponse {
    products: Product[];
    total: number;
    page: number;
    totalPages: number;
}

export interface CategoryItem {
    name: ProductCategory;
    count: number;
}

export interface SuppliersQuery {
    category?: string;
    page?: number;
    limit?: number;
}

export interface SuppliersResponse {
    suppliers: Supplier[];
    total: number;
    page: number;
    totalPages: number;
}

// ── Products ─────────────────────────────────────────────────────────────────

export async function fetchProducts(query?: ProductsQuery): Promise<ProductsResponse> {
    const params = new URLSearchParams();

    if (query) {
        if (query.category && query.category !== "all") params.set("category", query.category);
        if (query.brand) params.set("brand", query.brand);
        if (query.model) params.set("model", query.model);
        if (query.storage) params.set("storage", query.storage);
        if (query.color) params.set("color", query.color);
        if (query.supplierId) params.set("supplierId", query.supplierId);
        if (query.minPrice !== undefined) params.set("minPrice", String(query.minPrice));
        if (query.maxPrice !== undefined && query.maxPrice < 99999) params.set("maxPrice", String(query.maxPrice));
        if (query.inStock !== undefined) params.set("inStock", String(query.inStock));
        if (query.sort) params.set("sort", query.sort);
        if (query.page) params.set("page", String(query.page));
        if (query.limit) params.set("limit", String(query.limit));
        if (query.search) params.set("search", query.search);
    }

    const qs = params.toString();
    const res = await api.get<{ success: true; data: ProductsResponse }>(
        `/products${qs ? `?${qs}` : ""}`
    );
    return res.data.data;
}

export async function fetchProductCategories(): Promise<CategoryItem[]> {
    const res = await api.get<{ success: true; data: CategoryItem[] }>("/products/categories");
    return res.data.data;
}

export async function fetchProductById(id: string): Promise<Product> {
    const res = await api.get<{ success: true; data: Product }>(`/products/${id}`);
    return res.data.data;
}

// ── Suppliers ────────────────────────────────────────────────────────────────

export async function fetchSuppliers(query?: SuppliersQuery): Promise<SuppliersResponse> {
    const params = new URLSearchParams();

    if (query) {
        if (query.category) params.set("category", query.category);
        if (query.page) params.set("page", String(query.page));
        if (query.limit) params.set("limit", String(query.limit));
    }

    const qs = params.toString();
    const res = await api.get<{ success: true; data: SuppliersResponse }>(
        `/suppliers${qs ? `?${qs}` : ""}`
    );
    return res.data.data;
}

export async function fetchSupplierById(id: string): Promise<Supplier> {
    const res = await api.get<{ success: true; data: Supplier }>(`/suppliers/${id}`);
    return res.data.data;
}

export async function fetchSupplierProducts(supplierId: string): Promise<Product[]> {
    const res = await api.get<{ success: true; data: Product[] }>(
        `/suppliers/${supplierId}/products`
    );
    return res.data.data;
}

// ── Pricing ──────────────────────────────────────────────────────────────────

export interface BestPriceItem {
    productId: string;
    name: string;
    model: string;
    brand: string;
    storage: string;
    category: string;
    images: string[];
    bestPrice: number;
    avgPrice: number;
    discountPercent: number;
    supplierName: string;
    supplierId: string;
    supplierProductId: string;
    stock: number;
    paymentConditions: string;
    percentBelowAverage: number;
}

export interface SupplierRankEntry {
    rank: number;
    supplierProductId: string;
    supplierId: string;
    supplierName: string;
    price: number;
    stock: number;
    paymentConditions: string;
    isBestPrice: boolean;
    diffFromAvg: number;
    percentBelowAverage: number;
}

export interface ProductRanking {
    productId: string;
    productName: string;
    avgPrice: number;
    bestPrice: number;
    ranking: SupplierRankEntry[];
}

export async function fetchBestPrices(limit = 5, category?: string): Promise<BestPriceItem[]> {
    const params = new URLSearchParams({ limit: String(limit) });
    if (category) params.set("category", category);
    const res = await api.get<{ success: true; data: BestPriceItem[] }>(
        `/pricing/best-prices?${params.toString()}`
    );
    return res.data.data;
}

export async function fetchProductRanking(productId: string): Promise<ProductRanking> {
    const res = await api.get<{ success: true; data: ProductRanking }>(
        `/pricing/ranking/${productId}`
    );
    return res.data.data;
}

export async function fetchPriceHistory(
    supplierProductId: string,
    days = 30
): Promise<{ price: number; recordedAt: string }[]> {
    const res = await api.get<{
        success: true;
        data: { price: number; recordedAt: string }[];
    }>(`/pricing/history/${supplierProductId}?days=${days}`);
    return res.data.data;
}
