export type OrderStatus = "pending" | "confirmed" | "in_transit" | "delivered" | "cancelled";

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
    pending: "Aguardando",
    confirmed: "Confirmado",
    in_transit: "Em Trânsito",
    delivered: "Entregue",
    cancelled: "Cancelado",
};

export interface OrderItem {
    id: string;
    productId: string;
    productName: string;
    productSku: string;
    quantity: number;
    unitPrice: number;
}

export interface Order {
    id: string;
    status: OrderStatus;
    totalPrice: number;
    notes?: string;
    items: OrderItem[];
    createdAt: string;
}
