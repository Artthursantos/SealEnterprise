import type { FastifyInstance } from 'fastify';
import { authenticate } from '../../middlewares/auth.middleware.js';
import {
    summaryHandler,
    bestPricesHandler,
    recentOrdersHandler,
    featuredSuppliersHandler,
    supplierSummaryHandler,
    supplierRecentSalesHandler,
} from './dashboard.controller.js';

const authHook = { preHandler: [authenticate] };

export async function dashboardRoutes(app: FastifyInstance) {
    // ─── Buyer Dashboard ──────────────────────────────────────────────────────
    // GET /dashboard/summary  [autenticado]
    app.get('/summary', { ...authHook, handler: summaryHandler });

    // GET /dashboard/best-prices  [autenticado]
    app.get('/best-prices', { ...authHook, handler: bestPricesHandler });

    // GET /dashboard/recent-orders  [autenticado]
    app.get('/recent-orders', { ...authHook, handler: recentOrdersHandler });

    // GET /dashboard/featured-suppliers  [público]
    app.get('/featured-suppliers', { handler: featuredSuppliersHandler });

    // ─── Supplier Dashboard ───────────────────────────────────────────────────
    // GET /dashboard/supplier/summary  [autenticado, fornecedor]
    app.get('/supplier/summary', { ...authHook, handler: supplierSummaryHandler });

    // GET /dashboard/supplier/recent-sales  [autenticado, fornecedor]
    app.get('/supplier/recent-sales', { ...authHook, handler: supplierRecentSalesHandler });
}
