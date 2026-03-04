import type { FastifyInstance } from 'fastify';
import { authenticate } from '../../middlewares/auth.middleware.js';
import {
    summaryHandler,
    bestPricesHandler,
    recentOrdersHandler,
    featuredSuppliersHandler,
} from './dashboard.controller.js';

const authHook = { preHandler: [authenticate] };

export async function dashboardRoutes(app: FastifyInstance) {
    // GET /dashboard/summary  [autenticado]
    app.get('/summary', { ...authHook, handler: summaryHandler });

    // GET /dashboard/best-prices  [autenticado]
    app.get('/best-prices', { ...authHook, handler: bestPricesHandler });

    // GET /dashboard/recent-orders  [autenticado]
    app.get('/recent-orders', { ...authHook, handler: recentOrdersHandler });

    // GET /dashboard/featured-suppliers  [público]
    app.get('/featured-suppliers', { handler: featuredSuppliersHandler });
}
