import { api } from "@/lib/api";
import { Order } from "@/types/order";

// ── Types ────────────────────────────────────────────────────────────────────

export interface CreateOrderBody {
    supplierId: string;
    items: Array<{ supplierProductId: string; quantity: number }>;
    notes?: string;
}

export interface CreateOrderResult {
    order: Order & { supplierId: string };
    waUrl: string;
}

export interface OrdersListMeta {
    total: number;
    page: number;
    limit: number;
    hasMore: boolean;
}

// ── API calls ────────────────────────────────────────────────────────────────

export async function apiCreateOrder(
    body: CreateOrderBody
): Promise<CreateOrderResult> {
    const res = await api.post<{ success: true; data: CreateOrderResult }>("/orders", body);
    return res.data.data;
}

export async function apiFetchOrders(
    status?: string,
    page = 1
): Promise<{ orders: Order[]; meta: OrdersListMeta }> {
    const params: Record<string, string | number> = { page };
    if (status && status !== "todos") params.status = status;

    const res = await api.get<{
        success: true;
        data: Order[];
        meta: OrdersListMeta;
    }>("/orders", { params });

    return { orders: res.data.data, meta: res.data.meta };
}

export async function apiFetchOrderById(id: string): Promise<Order> {
    const res = await api.get<{ success: true; data: Order }>(`/orders/${id}`);
    return res.data.data;
}
