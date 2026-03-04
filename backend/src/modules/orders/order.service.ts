import { Decimal } from '@prisma/client/runtime/library';
import { prisma } from '../../config/prisma.js';
import type { CreateOrderInput, UpdateOrderStatusInput } from './order.schema.js';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function toNum(d: Decimal | string | number): number {
    return typeof d === 'number' ? d : Number(d);
}

function domainError(msg: string, statusCode: number, code: string) {
    return Object.assign(new Error(msg), { statusCode, code });
}

function orderNumber(id: string): string {
    return `#ORD-${id.replace(/-/g, '').slice(0, 5).toUpperCase()}`;
}

// Maps DB status strings → frontend status labels
const STATUS_MAP: Record<string, OrderStatusFrontend> = {
    pending: 'aguardando',
    confirmed: 'confirmado',
    in_transit: 'em_transito',
    delivered: 'entregue',
    cancelled: 'cancelado',
};

// ─── Types ────────────────────────────────────────────────────────────────────

export type OrderStatusFrontend =
    | 'aguardando'
    | 'confirmado'
    | 'em_transito'
    | 'entregue'
    | 'cancelado';

export interface OrderItemApi {
    id: string;
    supplierProductId: string;
    productId: string;
    productName: string;
    productImage?: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
}

export interface OrderApi {
    id: string;
    orderNumber: string;
    status: OrderStatusFrontend;
    supplierId: string;
    supplierName: string;
    items: OrderItemApi[];
    totalAmount: number;
    notes?: string;
    createdAt: string;
    updatedAt: string;
}

export interface CreateOrderResult {
    order: OrderApi;
    waUrl: string;
}

// ─── buildWhatsAppUrl ─────────────────────────────────────────────────────────

function buildWhatsAppUrl(
    order: OrderApi,
    profileName: string,
    profileCompany?: string | null,
): string {
    const lojista = profileCompany ? `${profileName} (${profileCompany})` : profileName;
    const lines = order.items
        .map(
            (i) =>
                `• ${i.productName} — ${i.quantity}x @ R$${i.unitPrice.toFixed(2)} = R$${i.subtotal.toFixed(2)}`,
        )
        .join('\n');

    const message =
        `Olá, ${order.supplierName}!\n\n` +
        `Pedido ${order.orderNumber} — ${lojista}\n\n` +
        `${lines}\n\n` +
        `*Total: R$${order.totalAmount.toFixed(2)}*\n\n` +
        `Podemos fechar negócio?`;

    return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

// ─── mapOrder ─────────────────────────────────────────────────────────────────

function mapOrder(raw: {
    id: string;
    status: string;
    supplierId: string;
    totalPrice: Decimal;
    notes: string | null;
    createdAt: Date;
    updatedAt: Date;
    supplier: { name: string };
    orderItems: Array<{
        id: string;
        supplierProductId: string;
        quantity: number;
        unitPrice: Decimal;
        supplierProduct: {
            product: {
                id: string;
                name: string;
                images: Array<{ url: string; isPrimary: boolean }>;
            };
        };
    }>;
}): OrderApi {
    const status = STATUS_MAP[raw.status] ?? 'aguardando';

    const items: OrderItemApi[] = raw.orderItems.map((oi) => {
        const unitPrice = toNum(oi.unitPrice);
        const primaryImg = oi.supplierProduct.product.images.find((img) => img.isPrimary);
        const item: OrderItemApi = {
            id: oi.id,
            supplierProductId: oi.supplierProductId,
            productId: oi.supplierProduct.product.id,
            productName: oi.supplierProduct.product.name,
            quantity: oi.quantity,
            unitPrice,
            subtotal: unitPrice * oi.quantity,
        };
        if (primaryImg) item.productImage = primaryImg.url;
        return item;
    });

    const base: OrderApi = {
        id: raw.id,
        orderNumber: orderNumber(raw.id),
        status,
        supplierId: raw.supplierId,
        supplierName: raw.supplier.name,
        items,
        totalAmount: toNum(raw.totalPrice),
        createdAt: raw.createdAt.toISOString(),
        updatedAt: raw.updatedAt.toISOString(),
    };
    if (raw.notes) base.notes = raw.notes;
    return base;
}

const ORDER_INCLUDE = {
    supplier: true,
    orderItems: {
        include: {
            supplierProduct: {
                include: {
                    product: {
                        include: { images: { where: { isPrimary: true }, take: 1 } },
                    },
                },
            },
        },
    },
} as const;

// ─── createOrder ──────────────────────────────────────────────────────────────

export async function createOrder(
    profileId: string,
    input: CreateOrderInput,
): Promise<CreateOrderResult> {
    // 1. Validate all supplierProducts belong to the given supplier
    const spIds = input.items.map((i) => i.supplierProductId);
    const supplierProducts = await prisma.supplierProduct.findMany({
        where: { id: { in: spIds }, supplierId: input.supplierId, isActive: true },
    });

    if (supplierProducts.length !== spIds.length) {
        throw domainError(
            'Um ou mais produtos não pertencem ao fornecedor informado ou estão inativos',
            400,
            'INVALID_ITEMS',
        );
    }

    // 2. Check stock for each item
    for (const item of input.items) {
        const sp = supplierProducts.find((s) => s.id === item.supplierProductId)!;
        if (sp.stock < item.quantity) {
            throw domainError(
                `Estoque insuficiente para o produto ${sp.id}. Disponível: ${sp.stock}`,
                400,
                'INSUFFICIENT_STOCK',
            );
        }
    }

    // 3. Compute total
    const total = input.items.reduce((acc, item) => {
        const sp = supplierProducts.find((s) => s.id === item.supplierProductId)!;
        return acc + toNum(sp.price) * item.quantity;
    }, 0);

    // 4. Create order + items + decrement stock + clear cart in transaction
    const profile = await prisma.profile.findUnique({ where: { id: profileId } });
    if (!profile) throw domainError('Perfil não encontrado', 404, 'NOT_FOUND');

    const createdOrder = await prisma.$transaction(async (tx) => {
        // Create order
        const order = await tx.order.create({
            data: {
                profileId,
                supplierId: input.supplierId,
                totalPrice: new Decimal(total),
                notes: input.notes ?? null,
                status: 'pending',
            },
        });

        // Create order items
        await tx.orderItem.createMany({
            data: input.items.map((item) => {
                const sp = supplierProducts.find((s) => s.id === item.supplierProductId)!;
                return {
                    orderId: order.id,
                    supplierProductId: item.supplierProductId,
                    quantity: item.quantity,
                    unitPrice: sp.price,
                };
            }),
        });

        // Decrement stock
        for (const item of input.items) {
            await tx.supplierProduct.update({
                where: { id: item.supplierProductId },
                data: { stock: { decrement: item.quantity } },
            });
        }

        // Clear cart items for this supplier/profile
        await tx.cartItem.deleteMany({
            where: {
                profileId,
                supplierProduct: { supplierId: input.supplierId },
            },
        });

        return order;
    });

    // 5. Fetch complete order with relations
    const fullOrder = await prisma.order.findUniqueOrThrow({
        where: { id: createdOrder.id },
        include: ORDER_INCLUDE,
    });

    const mapped = mapOrder(fullOrder);
    const waUrl = buildWhatsAppUrl(mapped, profile.name, profile.company);

    return { order: mapped, waUrl };
}

// ─── getOrders ────────────────────────────────────────────────────────────────

export async function getOrders(
    profileId: string,
    status?: string,
    page = 1,
    limit = 20,
): Promise<{ orders: OrderApi[]; total: number; page: number; limit: number; hasMore: boolean }> {
    // Map frontend status to DB status for filtering
    const dbStatusMap: Record<string, string> = {
        aguardando: 'pending',
        confirmado: 'confirmed',
        em_transito: 'in_transit',
        entregue: 'delivered',
        cancelado: 'cancelled',
    };

    const where: { profileId: string; status?: string } = { profileId };
    if (status) {
        where.status = dbStatusMap[status] ?? status;
    }

    const [total, rawOrders] = await Promise.all([
        prisma.order.count({ where }),
        prisma.order.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            skip: (page - 1) * limit,
            take: limit,
            include: ORDER_INCLUDE,
        }),
    ]);

    return {
        orders: rawOrders.map(mapOrder),
        total,
        page,
        limit,
        hasMore: page * limit < total,
    };
}

// ─── getOrderById ─────────────────────────────────────────────────────────────

export async function getOrderById(
    profileId: string,
    orderId: string,
): Promise<OrderApi> {
    const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: ORDER_INCLUDE,
    });

    if (!order || order.profileId !== profileId) {
        throw domainError('Pedido não encontrado', 404, 'NOT_FOUND');
    }

    return mapOrder(order);
}

// ─── updateOrderStatus ────────────────────────────────────────────────────────

export async function updateOrderStatus(
    orderId: string,
    input: UpdateOrderStatusInput,
): Promise<OrderApi> {
    const existing = await prisma.order.findUnique({ where: { id: orderId } });
    if (!existing) throw domainError('Pedido não encontrado', 404, 'NOT_FOUND');

    const updated = await prisma.order.update({
        where: { id: orderId },
        data: { status: input.status },
        include: ORDER_INCLUDE,
    });

    return mapOrder(updated);
}
