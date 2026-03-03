import { prisma } from '../../config/prisma.js';
import { cacheDel } from '../../config/redis.js';

/**
 * Snapshots the current price of every active SupplierProduct into price_history.
 * Also invalidates the Redis ranking cache for affected products.
 */
export async function runPriceSyncJob(): Promise<{ recorded: number; productsInvalidated: number }> {
    const activeSupplierProducts = await prisma.supplierProduct.findMany({
        where: { isActive: true },
        select: {
            id: true,
            price: true,
            productId: true,
        },
    });

    if (activeSupplierProducts.length === 0) {
        return { recorded: 0, productsInvalidated: 0 };
    }

    // Bulk-insert price history entries
    await prisma.priceHistory.createMany({
        data: activeSupplierProducts.map((sp) => ({
            supplierProductId: sp.id,
            price: sp.price,
            recordedAt: new Date(),
        })),
    });

    // Invalidate ranking cache for each unique product
    const uniqueProductIds = [...new Set(activeSupplierProducts.map((sp) => sp.productId))];
    await Promise.all(
        uniqueProductIds.map((id) => cacheDel(`pricing:ranking:${id}`)),
    );

    // Invalidate best-prices list cache (key prefix approach)
    // We delete the most common variants; full invalidation uses cacheDelPattern if available
    const limits = [5, 10, 20];
    const categories = ['all', 'iphones', 'samsung', 'macbooks', 'acessorios', 'outros'];
    await Promise.all(
        limits.flatMap((limit) =>
            categories.map((cat) => cacheDel(`pricing:best-prices:${limit}:${cat}`)),
        ),
    );

    console.log(
        `[price-sync] Recorded ${activeSupplierProducts.length} prices, invalidated ${uniqueProductIds.length} product caches`,
    );

    return {
        recorded: activeSupplierProducts.length,
        productsInvalidated: uniqueProductIds.length,
    };
}
