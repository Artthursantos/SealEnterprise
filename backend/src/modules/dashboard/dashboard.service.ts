import { Decimal } from '@prisma/client/runtime/library';
import { prisma } from '../../config/prisma.js';
import { getBestPricesCatalog, type BestPriceCatalogItem } from '../pricing/pricing.service.js';
import { suppliersService } from '../suppliers/suppliers.service.js';
import type { OrderStatusFrontend } from '../orders/order.service.js';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function toNum(d: Decimal | string | number | null | undefined): number {
    if (d === null || d === undefined) return 0;
    return typeof d === 'number' ? d : Number(d);
}

function orderNumber(id: string): string {
    return `#ORD-${id.replace(/-/g, '').slice(0, 5).toUpperCase()}`;
}

const STATUS_MAP: Record<string, OrderStatusFrontend> = {
    pending: 'aguardando',
    confirmed: 'confirmado',
    in_transit: 'em_transito',
    delivered: 'entregue',
    cancelled: 'cancelado',
};

// ─── Summary ──────────────────────────────────────────────────────────────────

export interface DashboardSummary {
    totalSpentThisMonth: number;
    totalSpentLastMonth: number;
    percentChange: number;
    totalSaved: number;
    activeOrders: number;
    activeOrdersInTransit: number;
    activeSuppliersCount: number;
}

export async function getDashboardSummary(profileId: string): Promise<DashboardSummary> {
    const now = new Date();
    const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

    const [thisMonthAgg, lastMonthAgg, activeOrders, activeSuppliersCount, thisMonthItems] =
        await Promise.all([
            prisma.order.aggregate({
                where: {
                    profileId,
                    createdAt: { gte: startOfThisMonth },
                    status: { notIn: ['cancelled'] },
                },
                _sum: { totalPrice: true },
            }),
            prisma.order.aggregate({
                where: {
                    profileId,
                    createdAt: { gte: startOfLastMonth, lte: endOfLastMonth },
                    status: { notIn: ['cancelled'] },
                },
                _sum: { totalPrice: true },
            }),
            prisma.order.findMany({
                where: { profileId, status: { in: ['pending', 'confirmed', 'in_transit'] } },
                select: { status: true },
            }),
            prisma.supplier.count({
                where: {
                    isActive: true,
                    supplierProducts: { some: { isActive: true, stock: { gt: 0 } } },
                },
            }),
            prisma.orderItem.findMany({
                where: {
                    order: {
                        profileId,
                        createdAt: { gte: startOfThisMonth },
                        status: { notIn: ['cancelled'] },
                    },
                },
                select: {
                    quantity: true,
                    unitPrice: true,
                    supplierProduct: {
                        select: {
                            product: {
                                select: {
                                    supplierProducts: {
                                        where: { isActive: true },
                                        select: { price: true },
                                    },
                                },
                            },
                        },
                    },
                },
            }),
        ]);

    const totalSpentThisMonth = toNum(thisMonthAgg._sum.totalPrice);
    const totalSpentLastMonth = toNum(lastMonthAgg._sum.totalPrice);
    const percentChange =
        totalSpentLastMonth > 0
            ? Math.round(
                ((totalSpentThisMonth - totalSpentLastMonth) / totalSpentLastMonth) * 1000,
            ) / 10
            : 0;

    const activeOrdersInTransit = activeOrders.filter((o) => o.status === 'in_transit').length;

    let totalSaved = 0;
    for (const oi of thisMonthItems) {
        const allPrices = oi.supplierProduct.product.supplierProducts.map((sp) => toNum(sp.price));
        if (allPrices.length > 1) {
            const avg = allPrices.reduce((a, b) => a + b, 0) / allPrices.length;
            totalSaved += Math.max(0, (avg - toNum(oi.unitPrice)) * oi.quantity);
        }
    }

    return {
        totalSpentThisMonth: Math.round(totalSpentThisMonth * 100) / 100,
        totalSpentLastMonth: Math.round(totalSpentLastMonth * 100) / 100,
        percentChange,
        totalSaved: Math.round(totalSaved * 100) / 100,
        activeOrders: activeOrders.length,
        activeOrdersInTransit,
        activeSuppliersCount,
    };
}

// ─── Best Prices ─────────────────────────────────────────────────────────────

export type { BestPriceCatalogItem as DashboardBestPriceItem };

export async function getDashboardBestPrices(limit = 5): Promise<BestPriceCatalogItem[]> {
    return getBestPricesCatalog({ limit });
}

// ─── Recent Orders ────────────────────────────────────────────────────────────

export interface DashboardRecentOrderItem {
    id: string;
    supplierProductId: string;
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
}

export interface DashboardRecentOrder {
    id: string;
    orderNumber: string;
    status: OrderStatusFrontend;
    supplierId: string;
    supplierName: string;
    items: DashboardRecentOrderItem[];
    totalAmount: number;
    createdAt: string;
}

export async function getDashboardRecentOrders(
    profileId: string,
    limit = 5,
): Promise<DashboardRecentOrder[]> {
    const orders = await prisma.order.findMany({
        where: { profileId },
        orderBy: { createdAt: 'desc' },
        take: limit,
        include: {
            supplier: true,
            orderItems: {
                include: {
                    supplierProduct: {
                        include: { product: true },
                    },
                },
            },
        },
    });

    return orders.map((o) => ({
        id: o.id,
        orderNumber: orderNumber(o.id),
        status: STATUS_MAP[o.status] ?? 'aguardando',
        supplierId: o.supplierId,
        supplierName: o.supplier.name,
        totalAmount: Math.round(toNum(o.totalPrice) * 100) / 100,
        createdAt: o.createdAt.toISOString(),
        items: o.orderItems.map((oi) => ({
            id: oi.id,
            supplierProductId: oi.supplierProductId,
            productId: oi.supplierProduct.productId,
            productName: oi.supplierProduct.product.name,
            quantity: oi.quantity,
            unitPrice: Math.round(toNum(oi.unitPrice) * 100) / 100,
            totalPrice: Math.round(toNum(oi.unitPrice) * oi.quantity * 100) / 100,
        })),
    }));
}

// ─── Featured Suppliers ───────────────────────────────────────────────────────

export async function getDashboardFeaturedSuppliers(limit = 8) {
    const result = await suppliersService.list({ page: 1, limit });
    return result.suppliers;
}
