import { api } from "@/lib/api";

// ── Types ────────────────────────────────────────────────────────────────────

export interface CartItemApi {
    id: string;
    supplierProductId: string;
    productId: string;
    productName: string;
    productSku: string;
    productImages: string[];
    supplierId: string;
    supplierName: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
    stock: number;
    paymentConditions: string;
    priceChanged: boolean;
    unavailable: boolean;
}

export interface CartApi {
    items: CartItemApi[];
    totalItems: number;
    totalAmount: number;
}

export interface CartSummaryApi {
    totalItems: number;
    totalAmount: number;
    bySupplier: Array<{
        supplierId: string;
        supplierName: string;
        subtotal: number;
        itemCount: number;
    }>;
}

// ── API calls ────────────────────────────────────────────────────────────────

export async function apiFetchCart(): Promise<CartApi> {
    const res = await api.get<{ success: true; data: CartApi }>("/cart");
    return res.data.data;
}

export async function apiFetchCartSummary(): Promise<CartSummaryApi> {
    const res = await api.get<{ success: true; data: CartSummaryApi }>("/cart/summary");
    return res.data.data;
}

export async function apiAddCartItem(
    supplierProductId: string,
    quantity = 1
): Promise<CartApi> {
    const res = await api.post<{ success: true; data: CartApi }>("/cart/items", {
        supplierProductId,
        quantity,
    });
    return res.data.data;
}

export async function apiUpdateCartItem(
    cartItemId: string,
    quantity: number
): Promise<CartApi> {
    const res = await api.patch<{ success: true; data: CartApi }>(
        `/cart/items/${cartItemId}`,
        { quantity }
    );
    return res.data.data;
}

export async function apiRemoveCartItem(cartItemId: string): Promise<CartApi> {
    const res = await api.delete<{ success: true; data: CartApi }>(
        `/cart/items/${cartItemId}`
    );
    return res.data.data;
}

export async function apiClearCart(): Promise<{ cleared: number }> {
    const res = await api.delete<{ success: true; data: { cleared: number } }>("/cart");
    return res.data.data;
}
