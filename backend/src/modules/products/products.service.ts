import { Decimal } from '@prisma/client/runtime/library';
import { prisma } from '../../config/prisma.js';
import { cacheGet, cacheSet } from '../../config/redis.js';
import type { ListProductsQuery } from './products.schema.js';

// ─── Category mapping ─────────────────────────────────────────────────────────
// DB stores category as "smartphones" | "tablets" | "accessories" | "macbooks"
// Frontend expects "iphones" | "samsung" | "macbooks" | "acessorios" | "outros"
function toFrontendCategory(brand: string, dbCategory: string): string {
    if (dbCategory === 'macbooks') return 'macbooks';
    if (dbCategory === 'accessories') return 'acessorios';
    if (brand === 'Apple') return 'iphones';
    if (brand === 'Samsung') return 'samsung';
    return 'outros';
}

// Reverse: frontend category → brand/dbCategory filter
function fromFrontendCategory(category: string): { brand?: string; dbCategory?: string; excludeBrands?: string[] } {
    switch (category) {
        case 'iphones': return { brand: 'Apple' };
        case 'samsung': return { brand: 'Samsung' };
        case 'macbooks': return { dbCategory: 'macbooks' };
        case 'acessorios': return { dbCategory: 'accessories' };
        case 'outros': return { excludeBrands: ['Apple', 'Samsung'] };
        default: return {};
    }
}

// ─── Types ────────────────────────────────────────────────────────────────────
type DbProduct = Awaited<ReturnType<typeof fetchProducts>>[0];

type DbSpecs = {
    battery?: string;
    screen?: string;
    camera?: string;
    storage?: string;
    color?: string;
    ram?: string;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
function toNum(d: Decimal | string | number): number {
    return typeof d === 'number' ? d : Number(d);
}

function mapToApiProduct(p: DbProduct) {
    const activeSPs = p.supplierProducts.filter((sp) => sp.isActive);
    const sorted = [...activeSPs].sort((a, b) => toNum(a.price) - toNum(b.price));
    const cheapest = sorted[0];

    const prices = activeSPs.map((sp) => toNum(sp.price));
    const bestPrice = prices.length ? Math.min(...prices) : 0;
    const avgPrice = prices.length ? prices.reduce((a, b) => a + b, 0) / prices.length : 0;
    const discountPercent =
        avgPrice > 0 ? Math.round(((avgPrice - bestPrice) / avgPrice) * 100) : 0;

    const totalStock = activeSPs.reduce((sum, sp) => sum + sp.stock, 0);
    const isLowStock = totalStock > 0 && totalStock < 10;

    const specs = (p.specs as DbSpecs) ?? {};

    const suppliers = sorted.map((sp, idx) => ({
        supplierProductId: sp.id,
        supplierId: sp.supplierId,
        supplierName: sp.supplier.name,
        supplierLogo: sp.supplier.logoUrl ?? undefined,
        price: toNum(sp.price),
        stock: sp.stock,
        paymentConditions: sp.paymentTerms ?? 'Consultar',
        isBestPrice: idx === 0,
    }));

    return {
        id: p.id,
        name: p.name,
        sku: p.sku,
        category: toFrontendCategory(p.brand, p.category),
        brand: p.brand,
        model: p.model,
        storage: specs.storage ?? '',
        color: specs.color ?? '',
        condition: 'novo' as const,
        images: p.images.map((img) => img.url),
        specs: {
            battery: specs.battery,
            screen: specs.screen,
            camera: specs.camera,
            storage: specs.storage,
            color: specs.color,
            ram: specs.ram,
        },
        suppliers,
        bestPrice,
        avgPrice: Math.round(avgPrice),
        discountPercent,
        isBestPriceBadge: discountPercent >= 3 && (cheapest !== undefined),
        isLowStockBadge: isLowStock,
        totalStock,
    };
}

// ─── Raw fetch (reused for list + single) ────────────────────────────────────
async function fetchProducts(where: object = {}) {
    return prisma.product.findMany({
        where,
        include: {
            images: { orderBy: { order: 'asc' } },
            supplierProducts: {
                where: { isActive: true },
                include: { supplier: true },
            },
        },
        orderBy: { name: 'asc' },
    });
}

// ─── Service ──────────────────────────────────────────────────────────────────
export const productsService = {
    async list(query: ListProductsQuery) {
        const cacheKey = `products:list:${JSON.stringify(query)}`;
        const cached = await cacheGet(cacheKey).catch(() => null);
        if (cached) return JSON.parse(cached);

        // Build where clause
        const where: Record<string, unknown> = {};

        if (query.category) {
            const { brand, dbCategory, excludeBrands } = fromFrontendCategory(query.category);
            if (brand) where['brand'] = brand;
            else if (dbCategory) where['category'] = dbCategory;
            else if (excludeBrands) {
                where['brand'] = { notIn: excludeBrands };
                where['category'] = { notIn: ['macbooks', 'accessories'] };
            } else where['category'] = query.category;
        }
        if (query.brand) where['brand'] = { contains: query.brand, mode: 'insensitive' };
        if (query.model) where['model'] = { contains: query.model, mode: 'insensitive' };
        if (query.search) {
            where['OR'] = [
                { name: { contains: query.search, mode: 'insensitive' } },
                { model: { contains: query.search, mode: 'insensitive' } },
                { brand: { contains: query.search, mode: 'insensitive' } },
            ];
        }
        if (query.supplierId) {
            where['supplierProducts'] = { some: { supplierId: query.supplierId, isActive: true } };
        }

        const raw = await prisma.product.findMany({
            where,
            include: {
                images: { orderBy: { order: 'asc' } },
                supplierProducts: {
                    where: { isActive: true },
                    include: { supplier: true },
                },
            },
            orderBy: { name: 'asc' },
        });

        let products = raw.map(mapToApiProduct);

        // Post-filter by price range (price is computed, can't push to DB query easily)
        if (query.minPrice !== undefined) products = products.filter((p) => p.bestPrice >= query.minPrice!);
        if (query.maxPrice !== undefined) products = products.filter((p) => p.bestPrice <= query.maxPrice!);
        if (query.storage) products = products.filter((p) => p.storage.toLowerCase().includes(query.storage!.toLowerCase()));
        if (query.color) products = products.filter((p) => p.color.toLowerCase().includes(query.color!.toLowerCase()));
        if (query.inStock === 'true') products = products.filter((p) => p.totalStock > 0);

        // Sort
        switch (query.sort) {
            case 'price_asc': products.sort((a, b) => a.bestPrice - b.bestPrice); break;
            case 'price_desc': products.sort((a, b) => b.bestPrice - a.bestPrice); break;
            case 'name_asc': products.sort((a, b) => a.name.localeCompare(b.name)); break;
            case 'name_desc': products.sort((a, b) => b.name.localeCompare(a.name)); break;
            case 'discount_desc': products.sort((a, b) => b.discountPercent - a.discountPercent); break;
            case 'newest': break; // already ordered by DB default
        }

        // Pagination
        const total = products.length;
        const start = (query.page - 1) * query.limit;
        const paged = products.slice(start, start + query.limit);
        const totalPages = Math.ceil(total / query.limit);

        const result = { products: paged, total, page: query.page, limit: query.limit, totalPages };
        await cacheSet(cacheKey, JSON.stringify(result), 120).catch(() => { });
        return result;
    },

    async categories() {
        const cacheKey = 'products:categories';
        const cached = await cacheGet(cacheKey).catch(() => null);
        if (cached) return JSON.parse(cached);

        const raw = await prisma.product.groupBy({
            by: ['brand', 'category'],
            _count: { id: true },
        });

        const countMap: Record<string, number> = {};
        for (const row of raw) {
            const cat = toFrontendCategory(row.brand, row.category);
            countMap[cat] = (countMap[cat] ?? 0) + row._count.id;
        }

        const categories = Object.entries(countMap).map(([name, count]) => ({ name, count }));
        await cacheSet(cacheKey, JSON.stringify(categories), 300).catch(() => { });
        return categories;
    },

    async getById(id: string) {
        const cacheKey = `products:detail:${id}`;
        const cached = await cacheGet(cacheKey).catch(() => null);
        if (cached) return JSON.parse(cached);

        const p = await prisma.product.findUnique({
            where: { id },
            include: {
                images: { orderBy: { order: 'asc' } },
                supplierProducts: {
                    where: { isActive: true },
                    include: {
                        supplier: true,
                        priceHistory: { orderBy: { recordedAt: 'desc' }, take: 30 },
                    },
                },
            },
        });

        if (!p) return null;

        const mapped = mapToApiProduct(p);
        const priceHistory = p.supplierProducts[0]?.priceHistory.map((h) => ({
            date: h.recordedAt,
            price: toNum(h.price),
        })) ?? [];

        const result = { ...mapped, priceHistory };
        await cacheSet(cacheKey, JSON.stringify(result), 300).catch(() => { });
        return result;
    },
};
