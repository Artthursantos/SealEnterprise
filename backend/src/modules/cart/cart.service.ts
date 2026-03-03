import { Decimal } from '@prisma/client/runtime/library';
import { prisma } from '../../config/prisma.js';
import type { AddCartItemInput, UpdateCartItemInput } from './cart.schema.js';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function toNum(d: Decimal | string | number): number {
    return typeof d === 'number' ? d : Number(d);
}

function domainError(msg: string, statusCode: number, code: string) {
    return Object.assign(new Error(msg), { statusCode, code });
}

// ─── Types ────────────────────────────────────────────────────────────────────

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
    unitPrice: number;       // price at time of fetch (may differ from addedAt price)
    subtotal: number;
    stock: number;
    paymentConditions: string;
    priceChanged: boolean;   // true if current price differs from when added
    unavailable: boolean;    // true if stock === 0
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

// ─── getCart ─────────────────────────────────────────────────────────────────

export async function getCart(profileId: string): Promise<CartApi> {
    const cartItems = await prisma.cartItem.findMany({
        where: { profileId },
        orderBy: { addedAt: 'asc' },
        include: {
            supplierProduct: {
                include: {
                    supplier: true,
                    product: {
                        include: { images: { where: { isPrimary: true }, take: 1 } },
                    },
                },
            },
        },
    });

    const items: CartItemApi[] = cartItems.map((ci) => {
        const sp = ci.supplierProduct;
        const product = sp.product;
        const currentPrice = toNum(sp.price);
        const unavailable = sp.stock === 0 || !sp.isActive;

        return {
            id: ci.id,
            supplierProductId: sp.id,
            productId: product.id,
            productName: product.name,
            productSku: product.sku,
            productImages: product.images.map((img) => img.url),
            supplierId: sp.supplierId,
            supplierName: sp.supplier.name,
            quantity: ci.quantity,
            unitPrice: currentPrice,
            subtotal: currentPrice * ci.quantity,
            stock: sp.stock,
            paymentConditions: sp.paymentTerms ?? 'à vista',
            priceChanged: false, // price_history comparison could be added later
            unavailable,
        };
    });

    const totalItems = items.reduce((a, i) => a + i.quantity, 0);
    const totalAmount = items.reduce((a, i) => a + i.subtotal, 0);

    return { items, totalItems, totalAmount };
}

// ─── addItem ─────────────────────────────────────────────────────────────────

export async function addItem(
    profileId: string,
    input: AddCartItemInput,
): Promise<CartApi> {
    // Verify supplierProduct exists and has stock
    const sp = await prisma.supplierProduct.findUnique({
        where: { id: input.supplierProductId },
    });

    if (!sp || !sp.isActive) {
        throw domainError('Produto do fornecedor não encontrado', 404, 'NOT_FOUND');
    }

    if (sp.stock < input.quantity) {
        throw domainError(
            `Estoque insuficiente. Disponível: ${sp.stock}`,
            400,
            'INSUFFICIENT_STOCK',
        );
    }

    // Upsert: if already in cart, increment quantity
    const existing = await prisma.cartItem.findUnique({
        where: {
            profileId_supplierProductId: {
                profileId,
                supplierProductId: input.supplierProductId,
            },
        },
    });

    if (existing) {
        const newQty = existing.quantity + input.quantity;
        if (sp.stock < newQty) {
            throw domainError(
                `Estoque insuficiente. Disponível: ${sp.stock}`,
                400,
                'INSUFFICIENT_STOCK',
            );
        }
        await prisma.cartItem.update({
            where: { id: existing.id },
            data: { quantity: newQty },
        });
    } else {
        await prisma.cartItem.create({
            data: {
                profileId,
                supplierProductId: input.supplierProductId,
                quantity: input.quantity,
            },
        });
    }

    return getCart(profileId);
}

// ─── updateItem ──────────────────────────────────────────────────────────────

export async function updateItem(
    profileId: string,
    cartItemId: string,
    input: UpdateCartItemInput,
): Promise<CartApi> {
    const item = await prisma.cartItem.findUnique({ where: { id: cartItemId } });

    if (!item || item.profileId !== profileId) {
        throw domainError('Item não encontrado', 404, 'NOT_FOUND');
    }

    if (input.quantity === 0) {
        await prisma.cartItem.delete({ where: { id: cartItemId } });
    } else {
        // Check stock
        const sp = await prisma.supplierProduct.findUnique({
            where: { id: item.supplierProductId },
        });
        if (sp && sp.stock < input.quantity) {
            throw domainError(
                `Estoque insuficiente. Disponível: ${sp.stock}`,
                400,
                'INSUFFICIENT_STOCK',
            );
        }
        await prisma.cartItem.update({
            where: { id: cartItemId },
            data: { quantity: input.quantity },
        });
    }

    return getCart(profileId);
}

// ─── removeItem ──────────────────────────────────────────────────────────────

export async function removeItem(profileId: string, cartItemId: string): Promise<CartApi> {
    const item = await prisma.cartItem.findUnique({ where: { id: cartItemId } });

    if (!item || item.profileId !== profileId) {
        throw domainError('Item não encontrado', 404, 'NOT_FOUND');
    }

    await prisma.cartItem.delete({ where: { id: cartItemId } });
    return getCart(profileId);
}

// ─── clearCart ───────────────────────────────────────────────────────────────

export async function clearCart(profileId: string): Promise<{ cleared: number }> {
    const result = await prisma.cartItem.deleteMany({ where: { profileId } });
    return { cleared: result.count };
}

// ─── getCartSummary ───────────────────────────────────────────────────────────

export async function getCartSummary(profileId: string): Promise<CartSummaryApi> {
    const cart = await getCart(profileId);

    const supplierMap = new Map<
        string,
        { supplierName: string; subtotal: number; itemCount: number }
    >();

    for (const item of cart.items) {
        const existing = supplierMap.get(item.supplierId);
        if (existing) {
            existing.subtotal += item.subtotal;
            existing.itemCount += item.quantity;
        } else {
            supplierMap.set(item.supplierId, {
                supplierName: item.supplierName,
                subtotal: item.subtotal,
                itemCount: item.quantity,
            });
        }
    }

    const bySupplier = [...supplierMap.entries()].map(([supplierId, v]) => ({
        supplierId,
        ...v,
    }));

    return {
        totalItems: cart.totalItems,
        totalAmount: cart.totalAmount,
        bySupplier,
    };
}
