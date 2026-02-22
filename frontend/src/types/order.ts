export type OrderStatus =
    | "aguardando"
    | "confirmado"
    | "em_transito"
    | "entregue"
    | "cancelado";

export interface OrderItem {
    productId: string;
    productName: string;
    productImage?: string;
    supplierId: string;
    supplierName: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
}

export interface Order {
    id: string;
    orderNumber: string;
    createdAt: string;
    updatedAt: string;
    status: OrderStatus;
    items: OrderItem[];
    totalAmount: number;
    supplierName: string;
    estimatedDelivery?: string;
    trackingCode?: string;
}
