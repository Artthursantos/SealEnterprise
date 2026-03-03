import { Decimal } from '@prisma/client/runtime/library';
import { prisma } from '../../config/prisma.js';
import { cacheGet, cacheSet, cacheDel } from '../../config/redis.js';
import type { BestPricesQuery } from './pricing.schema.js';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function toNum(d: Decimal | string | number): number {
    return typeof d === 'number' ? d : Number(d);
}

function categoryToFilter(category?: string): { brand?: string; dbCategory?: string } {
    if (!category) return {};
    switch (category) {
        case 'iphones': return { brand: 'Apple' };
        case 'samsung': return { brand: 'Samsung' };
        case 'macbooks': return { dbCategory: 'macbooks' };
        case 'acessorios': return { dbCategory: 'accessories' };
        default: return {};
    }
}

function toFrontendCategory(brand: string, dbCategory: string): string {
    if (dbCategory === 'macbooks') return 'macbooks';
    if (dbCategory === 'accessories') return 'acessorios';
    if (brand === 'Apple') return 'iphones';
    if (brand === 'Samsung') return 'samsung';
    return 'outros';
}

// ─── getRankingByProduct ─────────────────────────────────────────────────────

export interface SupplierRankEntry {
    rank: number;
    supplierProductId: string;
    supplierId: string;
    supplierName: string;
    price: number;
    stock: number;
    paymentConditions: string;
    isBestPrice: boolean;
    /** Positive = above average, negative = below average */
    diffFromAvg: number;
    /** Percentage points below average (positive means cheaper) */
    percentBelowAverage: number;
}

export interface ProductRanking {
    productId: string;
    productName: string;
    avgPrice: number;
    bestPrice: number;
    ranking: SupplierRankEntry[];
}

export async function getRankingByProduct(productId: string): Promise<ProductRanking> {
    const cacheKey = `pricing:ranking:${productId}`;
    const cached = await cacheGet(cacheKey);
    if (cached) return JSON.parse(cached) as ProductRanking;

    const product = await prisma.product.findUnique({
        where: { id: productId },
        include: {
            supplierProducts: {
                where: { isActive: true },
                include: { supplier: true },
            },
        },
    });

    if (!product) {
        const err = Object.assign(new Error('Produto não encontrado'), { statusCode: 404, code: 'NOT_FOUND' });
        throw err;
    }

    const active = product.supplierProducts;
    if (active.length === 0) {
        return {
            productId,
            productName: product.name,
            avgPrice: 0,
            bestPrice: 0,
            ranking: [],
        };
    }

    const prices = active.map((sp) => toNum(sp.price));
    const avg = prices.reduce((a, b) => a + b, 0) / prices.length;
    const sorted = [...active].sort((a, b) => toNum(a.price) - toNum(b.price));
    const bestPrice = toNum(sorted[0]!.price);

    const ranking: SupplierRankEntry[] = sorted.map((sp, i) => {
        const price = toNum(sp.price);
        const diffFromAvg = price - avg;
        const percentBelowAverage = avg > 0 ? ((avg - price) / avg) * 100 : 0;

        return {
            rank: i + 1,
            supplierProductId: sp.id,
            supplierId: sp.supplierId,
            supplierName: sp.supplier.name,
            price,
            stock: sp.stock,
            paymentConditions: sp.paymentTerms ?? 'à vista',
            isBestPrice: i === 0,
            diffFromAvg: Math.round(diffFromAvg * 100) / 100,
            percentBelowAverage: Math.round(percentBelowAverage * 10) / 10,
        };
    });

    const result: ProductRanking = {
        productId,
        productName: product.name,
        avgPrice: Math.round(avg * 100) / 100,
        bestPrice,
        ranking,
    };

    await cacheSet(cacheKey, JSON.stringify(result), 300); // 5 min
    return result;
}

// ─── getBestPricesCatalog ────────────────────────────────────────────────────

export interface BestPriceCatalogItem {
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

export async function getBestPricesCatalog(query: BestPricesQuery): Promise<BestPriceCatalogItem[]> {
    const cacheKey = `pricing:best-prices:${query.limit}:${query.category ?? 'all'}`;
    const cached = await cacheGet(cacheKey);
    if (cached) return JSON.parse(cached) as BestPriceCatalogItem[];

    const { brand, dbCategory } = categoryToFilter(query.category);

    const products = await prisma.product.findMany({
        where: {
            ...(brand ? { brand } : {}),
            ...(dbCategory ? { category: dbCategory } : {}),
        },
        include: {
            images: { where: { isPrimary: true }, take: 1 },
            supplierProducts: {
                where: { isActive: true, stock: { gt: 0 } },
                include: { supplier: true },
                orderBy: { price: 'asc' },
                take: 3,
            },
        },
        orderBy: { createdAt: 'asc' },
    });

    const items: BestPriceCatalogItem[] = [];

    for (const p of products) {
        const active = p.supplierProducts;
        if (active.length === 0) continue;

        const sorted = [...active].sort((a, b) => toNum(a.price) - toNum(b.price));
        const cheapest = sorted[0]!;
        const prices = active.map((sp) => toNum(sp.price));
        const avg = prices.reduce((a, b) => a + b, 0) / prices.length;
        const bestPrice = toNum(cheapest.price);
        const discountPercent = avg > 0 ? Math.round(((avg - bestPrice) / avg) * 100) : 0;
        const percentBelowAverage = avg > 0 ? Math.round(((avg - bestPrice) / avg) * 1000) / 10 : 0;

        // Get storage from specs
        const specs = p.specs as Record<string, string>;
        const storage = specs?.storage ?? '';

        items.push({
            productId: p.id,
            name: p.name,
            model: p.model,
            brand: p.brand,
            storage,
            category: toFrontendCategory(p.brand, p.category),
            images: p.images.map((img) => img.url),
            bestPrice,
            avgPrice: Math.round(avg * 100) / 100,
            discountPercent,
            supplierName: cheapest.supplier.name,
            supplierId: cheapest.supplierId,
            supplierProductId: cheapest.id,
            stock: cheapest.stock,
            paymentConditions: cheapest.paymentTerms ?? 'à vista',
            percentBelowAverage,
        });
    }

    // Sort by biggest discount first, take limit
    items.sort((a, b) => b.discountPercent - a.discountPercent);
    const result = items.slice(0, query.limit);

    await cacheSet(cacheKey, JSON.stringify(result), 180); // 3 min
    return result;
}

// ─── getPriceHistory ─────────────────────────────────────────────────────────

export interface PriceHistoryEntry {
    price: number;
    recordedAt: string;
}

export async function getPriceHistory(
    supplierProductId: string,
    days: number,
): Promise<PriceHistoryEntry[]> {
    const cacheKey = `pricing:history:${supplierProductId}:${days}`;
    const cached = await cacheGet(cacheKey);
    if (cached) return JSON.parse(cached) as PriceHistoryEntry[];

    const since = new Date();
    since.setDate(since.getDate() - days);

    const rows = await prisma.priceHistory.findMany({
        where: {
            supplierProductId,
            recordedAt: { gte: since },
        },
        orderBy: { recordedAt: 'asc' },
    });

    const result: PriceHistoryEntry[] = rows.map((r) => ({
        price: toNum(r.price),
        recordedAt: r.recordedAt.toISOString(),
    }));

    await cacheSet(cacheKey, JSON.stringify(result), 300); // 5 min
    return result;
}

// ─── calculateSavings ────────────────────────────────────────────────────────

export async function calculateSavings(profileId: string): Promise<number> {
    // Will be fully implemented once orders are created (Etapa 7)
    // For now: compute theoretical savings on any past order items
    const orders = await prisma.order.findMany({
        where: { profileId },
        include: {
            orderItems: {
                include: {
                    supplierProduct: {
                        include: {
                            product: {
                                include: {
                                    supplierProducts: {
                                        where: { isActive: true },
                                    },
                                },
                            },
                        },
                    },
                },
            },
        },
    });

    let totalSavings = 0;

    for (const order of orders) {
        for (const item of order.orderItems) {
            const paidPrice = toNum(item.unitPrice);
            const allPrices = item.supplierProduct.product.supplierProducts.map((sp) =>
                toNum(sp.price),
            );
            if (allPrices.length <= 1) continue;
            const avg = allPrices.reduce((a, b) => a + b, 0) / allPrices.length;
            const savings = (avg - paidPrice) * item.quantity;
            if (savings > 0) totalSavings += savings;
        }
    }

    return Math.round(totalSavings * 100) / 100;
}

// ─── invalidateProductPricingCache ───────────────────────────────────────────

export async function invalidateProductPricingCache(productId: string): Promise<void> {
    await cacheDel(`pricing:ranking:${productId}`);
    // Best-prices cache uses wildcard — handled by price-sync job
}
