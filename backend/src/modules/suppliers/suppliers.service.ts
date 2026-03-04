import { prisma } from '../../config/prisma.js';
import { cacheGet, cacheSet } from '../../config/redis.js';
import type { ListSuppliersQuery } from './suppliers.schema.js';

function initials(name: string): string {
    return name
        .split(' ')
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() ?? '')
        .join('');
}

const SUPPLIER_COLORS = ['#1B72C8', '#6366F1', '#F59E0B', '#EF4444', '#10B981', '#8B5CF6'];

function colorForId(id: string): string {
    const hash = id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
    return SUPPLIER_COLORS[hash % SUPPLIER_COLORS.length]!;
}

function mapSupplier(s: {
    id: string;
    name: string;
    slug: string;
    category: string;
    logoUrl: string | null;
    rating: { toString(): string };
    isActive: boolean;
    createdAt: Date;
    _count: { supplierProducts: number };
}) {
    return {
        id: s.id,
        name: s.name,
        slug: s.slug,
        initials: initials(s.name),
        color: colorForId(s.id),
        logo: s.logoUrl ?? undefined,
        rating: Number(s.rating),
        totalProducts: s._count.supplierProducts,
        avgDeliveryDays: 3, // placeholder until we store delivery data
        acceptedPayments: ['PIX', 'Boleto', 'Cartão'],
        verified: true,
        location: 'Brasil',
        category: s.category,
    };
}

export const suppliersService = {
    async list(query: ListSuppliersQuery) {
        const cacheKey = `suppliers:list:${JSON.stringify(query)}`;
        const cached = await cacheGet(cacheKey).catch(() => null);
        if (cached) return JSON.parse(cached);

        const where: Record<string, unknown> = { isActive: true };
        if (query.category) where['category'] = query.category;

        const [raw, total] = await Promise.all([
            prisma.supplier.findMany({
                where,
                include: {
                    _count: { select: { supplierProducts: { where: { isActive: true } } } },
                },
                orderBy: [{ rating: 'desc' }, { name: 'asc' }],
                skip: (query.page - 1) * query.limit,
                take: query.limit,
            }),
            prisma.supplier.count({ where }),
        ]);

        const suppliers = raw.map(mapSupplier);
        const result = { suppliers, total, page: query.page, limit: query.limit };
        await cacheSet(cacheKey, JSON.stringify(result), 120).catch(() => { });
        return result;
    },

    async getById(id: string) {
        const cacheKey = `suppliers:detail:${id}`;
        const cached = await cacheGet(cacheKey).catch(() => null);
        if (cached) return JSON.parse(cached);

        const s = await prisma.supplier.findUnique({
            where: { id },
            include: {
                _count: { select: { supplierProducts: { where: { isActive: true } } } },
            },
        });

        if (!s) return null;
        const result = mapSupplier(s);
        await cacheSet(cacheKey, JSON.stringify(result), 300).catch(() => { });
        return result;
    },

    async getProducts(supplierId: string) {
        const cacheKey = `suppliers:${supplierId}:products`;
        const cached = await cacheGet(cacheKey).catch(() => null);
        if (cached) return JSON.parse(cached);

        const sps = await prisma.supplierProduct.findMany({
            where: { supplierId, isActive: true },
            include: {
                product: {
                    include: {
                        images: { orderBy: { order: 'asc' }, take: 1 },
                    },
                },
            },
            orderBy: { price: 'asc' },
        });

        const products = sps.map((sp) => ({
            id: sp.product.id,
            name: sp.product.name,
            brand: sp.product.brand,
            model: sp.product.model,
            sku: sp.product.sku,
            price: Number(sp.price),
            stock: sp.stock,
            paymentTerms: sp.paymentTerms ?? 'Consultar',
            image: sp.product.images[0]?.url ?? null,
        }));

        await cacheSet(cacheKey, JSON.stringify(products), 120).catch(() => { });
        return products;
    },
};
