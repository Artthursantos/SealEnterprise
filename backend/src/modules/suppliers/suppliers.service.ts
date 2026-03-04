import { prisma } from '../../config/prisma.js';
import { cacheGet, cacheSet, cacheDel } from '../../config/redis.js';
import type { ListSuppliersQuery, CreateSupplierProductInput, UpdateSupplierProductInput } from './suppliers.schema.js';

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
            supplierProductId: sp.id,
            name: sp.product.name,
            brand: sp.product.brand,
            model: sp.product.model,
            sku: sp.product.sku,
            category: sp.product.category,
            price: Number(sp.price),
            stock: sp.stock,
            paymentTerms: sp.paymentTerms ?? 'Consultar',
            isActive: sp.isActive,
            image: sp.product.images[0]?.url ?? null,
        }));

        await cacheSet(cacheKey, JSON.stringify(products), 120).catch(() => { });
        return products;
    },

    // ─── My Products (authenticated supplier) ────────────────────────────────

    async getMyProducts(supplierId: string) {
        const sps = await prisma.supplierProduct.findMany({
            where: { supplierId },
            include: {
                product: {
                    include: {
                        images: { orderBy: { order: 'asc' }, take: 1 },
                        supplierProducts: {
                            where: { isActive: true },
                            select: { price: true, supplierId: true },
                        },
                    },
                },
            },
            orderBy: { updatedAt: 'desc' },
        });

        return sps.map((sp) => {
            const rivals = sp.product.supplierProducts
                .filter((r) => r.supplierId !== supplierId)
                .map((r) => Number(r.price));
            const cheapestRival = rivals.length > 0 ? Math.min(...rivals) : null;

            return {
                id: sp.id,
                productId: sp.product.id,
                name: sp.product.name,
                brand: sp.product.brand,
                model: sp.product.model,
                sku: sp.product.sku,
                category: sp.product.category,
                price: Number(sp.price),
                stock: sp.stock,
                paymentTerms: sp.paymentTerms ?? 'Consultar',
                isActive: sp.isActive,
                image: sp.product.images[0]?.url ?? null,
                cheapestRival,
                isCheapest: cheapestRival === null || Number(sp.price) <= cheapestRival,
                rivalCount: rivals.length,
            };
        });
    },

    async createMyProduct(supplierId: string, input: CreateSupplierProductInput) {
        function slugifyProduct(text: string): string {
            return text
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
        }

        // Check if a product with this SKU already exists
        let product = await prisma.product.findUnique({ where: { sku: input.sku } });

        if (!product) {
            // Create the base Product record
            const baseSlug = slugifyProduct(`${input.brand}-${input.model}-${input.sku}`);
            let slug = baseSlug;
            let attempt = 0;
            while (await prisma.product.findUnique({ where: { slug } })) {
                attempt++;
                slug = `${baseSlug}-${attempt}`;
            }

            const specs: Record<string, string> = {};
            if (input.storage) specs['storage'] = input.storage;
            if (input.color) specs['color'] = input.color;

            product = await prisma.product.create({
                data: {
                    name: input.productName,
                    slug,
                    brand: input.brand,
                    model: input.model,
                    category: input.category,
                    sku: input.sku,
                    specs,
                },
            });
        }

        // Check if this supplier already has this product
        const existing = await prisma.supplierProduct.findUnique({
            where: { supplierId_productId: { supplierId, productId: product.id } },
        });

        if (existing) {
            throw Object.assign(
                new Error('Você já cadastrou este produto. Edite-o para atualizar preço/estoque.'),
                { statusCode: 409, code: 'ALREADY_EXISTS' },
            );
        }

        const sp = await prisma.supplierProduct.create({
            data: {
                supplierId,
                productId: product.id,
                price: input.price,
                stock: input.stock,
                paymentTerms: input.paymentTerms ?? null,
            },
            include: {
                product: { include: { images: { take: 1 } } },
            },
        });

        // Invalidate caches
        await cacheDel(`suppliers:${supplierId}:products`).catch(() => { });

        return {
            id: sp.id,
            productId: sp.product.id,
            name: sp.product.name,
            brand: sp.product.brand,
            model: sp.product.model,
            sku: sp.product.sku,
            price: Number(sp.price),
            stock: sp.stock,
            paymentTerms: sp.paymentTerms ?? 'Consultar',
            isActive: sp.isActive,
            image: sp.product.images[0]?.url ?? null,
        };
    },

    async updateMyProduct(supplierId: string, supplierProductId: string, input: UpdateSupplierProductInput) {
        const sp = await prisma.supplierProduct.findFirst({
            where: { id: supplierProductId, supplierId },
        });

        if (!sp) {
            throw Object.assign(
                new Error('Produto não encontrado ou não pertence a este fornecedor'),
                { statusCode: 404, code: 'NOT_FOUND' },
            );
        }

        const data: Record<string, unknown> = {};
        if (input.price !== undefined) data['price'] = input.price;
        if (input.stock !== undefined) data['stock'] = input.stock;
        if (input.paymentTerms !== undefined) data['paymentTerms'] = input.paymentTerms;
        if (input.isActive !== undefined) data['isActive'] = input.isActive;

        const updated = await prisma.supplierProduct.update({
            where: { id: supplierProductId },
            data,
            include: {
                product: { include: { images: { take: 1 } } },
            },
        });

        // If price changed, record in history
        if (input.price !== undefined && input.price !== Number(sp.price)) {
            await prisma.priceHistory.create({
                data: {
                    supplierProductId,
                    price: input.price,
                },
            });
        }

        // Invalidate caches
        await cacheDel(`suppliers:${supplierId}:products`).catch(() => { });
        await cacheDel(`products:detail:${sp.productId}`).catch(() => { });

        return {
            id: updated.id,
            productId: updated.product.id,
            name: updated.product.name,
            price: Number(updated.price),
            stock: updated.stock,
            paymentTerms: updated.paymentTerms ?? 'Consultar',
            isActive: updated.isActive,
            image: updated.product.images[0]?.url ?? null,
        };
    },

    async deleteMyProduct(supplierId: string, supplierProductId: string) {
        const sp = await prisma.supplierProduct.findFirst({
            where: { id: supplierProductId, supplierId },
        });

        if (!sp) {
            throw Object.assign(
                new Error('Produto não encontrado ou não pertence a este fornecedor'),
                { statusCode: 404, code: 'NOT_FOUND' },
            );
        }

        // Soft-delete (desativar)
        await prisma.supplierProduct.update({
            where: { id: supplierProductId },
            data: { isActive: false },
        });

        await cacheDel(`suppliers:${supplierId}:products`).catch(() => { });
    },
};
