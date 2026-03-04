import { api } from "@/lib/api";
import type { Supplier } from "@/types/supplier";
import type { BestPriceItem } from "@/services/products.service";

// ── Types ────────────────────────────────────────────────────────────────────

export interface DashboardSummary {
    totalSpentThisMonth: number;
    totalSpentLastMonth: number;
    percentChange: number;
    totalSaved: number;
    activeOrders: number;
    activeOrdersInTransit: number;
    activeSuppliersCount: number;
}

export interface DashboardRecentOrderItem {
    id: string;
    supplierProductId: string;
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
}

export type DashboardOrderStatus =
    | "aguardando"
    | "confirmado"
    | "em_transito"
    | "entregue"
    | "cancelado";

export interface DashboardRecentOrder {
    id: string;
    orderNumber: string;
    status: DashboardOrderStatus;
    supplierId: string;
    supplierName: string;
    items: DashboardRecentOrderItem[];
    totalAmount: number;
    createdAt: string;
}

// ── API calls ────────────────────────────────────────────────────────────────

export async function fetchDashboardSummary(): Promise<DashboardSummary> {
    const res = await api.get<{ success: true; data: DashboardSummary }>("/dashboard/summary");
    return res.data.data;
}

export async function fetchDashboardBestPrices(limit = 5): Promise<BestPriceItem[]> {
    const res = await api.get<{ success: true; data: BestPriceItem[] }>(
        `/dashboard/best-prices?limit=${limit}`
    );
    return res.data.data;
}

export async function fetchDashboardRecentOrders(limit = 5): Promise<DashboardRecentOrder[]> {
    const res = await api.get<{ success: true; data: DashboardRecentOrder[] }>(
        `/dashboard/recent-orders?limit=${limit}`
    );
    return res.data.data;
}

export async function fetchDashboardFeaturedSuppliers(limit = 8): Promise<Supplier[]> {
    const res = await api.get<{ success: true; data: Supplier[] }>(
        `/dashboard/featured-suppliers?limit=${limit}`
    );
    return res.data.data;
}
