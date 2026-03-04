import { buildApp } from './app.js';
import { env } from './config/env.js';
import { prisma } from './config/prisma.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { productsRoutes } from './modules/products/products.routes.js';
import { suppliersRoutes } from './modules/suppliers/suppliers.routes.js';
import { pricingRoutes } from './modules/pricing/pricing.routes.js';
import { cartRoutes } from './modules/cart/cart.routes.js';
import { ordersRoutes } from './modules/orders/order.routes.js';
import { dashboardRoutes } from './modules/dashboard/dashboard.routes.js';
import { startPriceSyncWorker, stopPriceSyncWorker } from './jobs/workers/price-sync.worker.js';
import { startOrderNotifyWorker, stopOrderNotifyWorker } from './jobs/workers/order-notify.worker.js';

async function start() {
    const app = await buildApp();

    // Health check
    app.get(
        '/health',
        {
            schema: {
                description: 'Verifica status da API',
                tags: ['Sistema'],
                response: {
                    200: {
                        type: 'object',
                        properties: {
                            status: { type: 'string' },
                            timestamp: { type: 'string' },
                            version: { type: 'string' },
                        },
                    },
                },
            },
        },
        async () => ({
            status: 'ok',
            timestamp: new Date().toISOString(),
            version: '1.0.0',
        }),
    );

    // Módulos
    await app.register(authRoutes, { prefix: '/auth' });
    await app.register(productsRoutes, { prefix: '/products' });
    await app.register(suppliersRoutes, { prefix: '/suppliers' });
    await app.register(pricingRoutes, { prefix: '/pricing' });
    await app.register(cartRoutes, { prefix: '/cart' });
    await app.register(ordersRoutes, { prefix: '/orders' });
    await app.register(dashboardRoutes, { prefix: '/dashboard' });

    try {
        await app.listen({ port: env.PORT, host: '0.0.0.0' });
        app.log.info(`🚀 Backend rodando em http://localhost:${env.PORT}`);
        app.log.info(`📚 Documentação em http://localhost:${env.PORT}/docs`);

        // Start background jobs
        await startPriceSyncWorker();
        await startOrderNotifyWorker();
    } catch (err) {
        app.log.error(err);
        await prisma.$disconnect();
        process.exit(1);
    }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
    await stopPriceSyncWorker();
    await stopOrderNotifyWorker();
    await prisma.$disconnect();
    process.exit(0);
});

process.on('SIGINT', async () => {
    await stopPriceSyncWorker();
    await stopOrderNotifyWorker();
    await prisma.$disconnect();
    process.exit(0);
});

start();
