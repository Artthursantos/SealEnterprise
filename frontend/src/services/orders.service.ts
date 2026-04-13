import { createClient } from "@/lib/supabase/client";
import type { Order, OrderStatus } from "@/types/order";
import { clearCart } from "./cart.service";

const supabase = createClient();

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER!;

export interface CreateOrderInput {
    items: {
        productId: string;
        productName: string;
        quantity: number;
        unitPrice: number;
        sku: string;
    }[];
    notes?: string;
}

export function buildOrderWhatsAppUrl(order: {
    id: string;
    totalPrice: number;
    items: { productName: string; quantity: number; unitPrice: number }[];
}): string {
    const itemLines = order.items
        .map(
            (i) =>
                `▪ ${i.productName} x${i.quantity} — R$ ${(i.unitPrice * i.quantity).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`
        )
        .join("\n");

    const message = [
        `Olá! Gostaria de finalizar meu pedido:`,
        ``,
        itemLines,
        ``,
        `*Total: R$ ${order.totalPrice.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}*`,
        ``,
        `Pedido nº ${order.id.slice(0, 8).toUpperCase()}`,
    ].join("\n");

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export async function createOrder(
    input: CreateOrderInput,
    options?: { clearCartAfter?: boolean }
): Promise<{ order: Order; waUrl: string }> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Não autenticado");

    const totalPrice = input.items.reduce(
        (sum, i) => sum + i.unitPrice * i.quantity,
        0
    );

    const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({ profile_id: user.id, total_price: totalPrice, notes: input.notes ?? null })
        .select()
        .single();

    if (orderError) throw new Error(orderError.message);

    const orderItems = input.items.map((i) => ({
        order_id: order.id,
        product_id: i.productId,
        quantity: i.quantity,
        unit_price: i.unitPrice,
    }));

    const { error: itemsError } = await supabase.from("order_items").insert(orderItems);
    if (itemsError) throw new Error(itemsError.message);

    if (options?.clearCartAfter !== false) {
        await clearCart();
    }

    const mappedOrder: Order = {
        id: order.id,
        status: order.status as OrderStatus,
        totalPrice: Number(order.total_price),
        notes: order.notes ?? undefined,
        items: input.items.map((i, idx) => ({
            id: orderItems[idx].order_id,
            productId: i.productId,
            productName: i.productName,
            productSku: i.sku,
            quantity: i.quantity,
            unitPrice: i.unitPrice,
        })),
        createdAt: order.created_at ?? new Date().toISOString(),
    };

    const waUrl = buildOrderWhatsAppUrl(mappedOrder);

    return { order: mappedOrder, waUrl };
}

export async function fetchOrderById(orderId: string): Promise<Order | null> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase
        .from("orders")
        .select(
            `id, status, total_price, notes, created_at,
       order_items(id, product_id, quantity, unit_price, products(name, sku))`
        )
        .eq("id", orderId)
        .eq("profile_id", user.id)
        .single();

    if (error || !data) return null;

    return {
        id: data.id as string,
        status: data.status as OrderStatus,
        totalPrice: Number(data.total_price),
        notes: data.notes ?? undefined,
        createdAt: data.created_at as string,
        items: ((data.order_items as unknown[]) ?? []).map((item) => {
            const it = item as Record<string, unknown>;
            const product = it.products as Record<string, unknown>;
            return {
                id: it.id as string,
                productId: it.product_id as string,
                productName: (product?.name as string) ?? "Produto",
                productSku: (product?.sku as string) ?? "",
                quantity: Number(it.quantity),
                unitPrice: Number(it.unit_price),
            };
        }),
    };
}

export async function fetchOrders(status?: OrderStatus): Promise<Order[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    let q = supabase
        .from("orders")
        .select(
            `id, status, total_price, notes, created_at,
       order_items(id, product_id, quantity, unit_price, products(name, sku))`
        )
        .eq("profile_id", user.id)
        .order("created_at", { ascending: false });

    if (status) q = q.eq("status", status);

    const { data, error } = await q;
    if (error) throw new Error(error.message);

    return (data ?? []).map((row) => ({
        id: row.id as string,
        status: row.status as OrderStatus,
        totalPrice: Number(row.total_price),
        notes: row.notes ?? undefined,
        createdAt: row.created_at as string,
        items: ((row.order_items as unknown[]) ?? []).map((item) => {
            const it = item as Record<string, unknown>;
            const product = it.products as Record<string, unknown>;
            return {
                id: it.id as string,
                productId: it.product_id as string,
                productName: (product?.name as string) ?? "Produto",
                productSku: (product?.sku as string) ?? "",
                quantity: Number(it.quantity),
                unitPrice: Number(it.unit_price),
            };
        }),
    }));
}
