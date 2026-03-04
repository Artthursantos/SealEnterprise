import type { FastifyRequest, FastifyReply } from 'fastify';
import {
    getDashboardSummary,
    getDashboardBestPrices,
    getDashboardRecentOrders,
    getDashboardFeaturedSuppliers,
    getSupplierDashboardSummary,
    getSupplierRecentSales,
} from './dashboard.service.js';

export async function summaryHandler(req: FastifyRequest, reply: FastifyReply) {
    const profileId = req.profile!.id;
    const data = await getDashboardSummary(profileId);
    return reply.send({ success: true, data });
}

export async function bestPricesHandler(
    req: FastifyRequest<{ Querystring: { limit?: string } }>,
    reply: FastifyReply,
) {
    const limit = req.query.limit ? Math.min(Number(req.query.limit), 20) : 5;
    const data = await getDashboardBestPrices(isNaN(limit) ? 5 : limit);
    return reply.send({ success: true, data });
}

export async function recentOrdersHandler(
    req: FastifyRequest<{ Querystring: { limit?: string } }>,
    reply: FastifyReply,
) {
    const profileId = req.profile!.id;
    const limit = req.query.limit ? Math.min(Number(req.query.limit), 20) : 5;
    const data = await getDashboardRecentOrders(profileId, isNaN(limit) ? 5 : limit);
    return reply.send({ success: true, data });
}

export async function featuredSuppliersHandler(
    req: FastifyRequest<{ Querystring: { limit?: string } }>,
    reply: FastifyReply,
) {
    const limit = req.query.limit ? Math.min(Number(req.query.limit), 20) : 8;
    const data = await getDashboardFeaturedSuppliers(isNaN(limit) ? 8 : limit);
    return reply.send({ success: true, data });
}

// ─── Supplier Dashboard ───────────────────────────────────────────────────────

export async function supplierSummaryHandler(req: FastifyRequest, reply: FastifyReply) {
    const profile = (req as FastifyRequest & { profile: { supplierId: string | null } }).profile;
    if (!profile?.supplierId) {
        return reply.status(403).send({
            success: false,
            error: { code: 'FORBIDDEN', message: 'Conta de fornecedor não configurada' },
        });
    }
    const data = await getSupplierDashboardSummary(profile.supplierId);
    return reply.send({ success: true, data });
}

export async function supplierRecentSalesHandler(
    req: FastifyRequest<{ Querystring: { limit?: string } }>,
    reply: FastifyReply,
) {
    const profile = (req as FastifyRequest & { profile: { supplierId: string | null } }).profile;
    if (!profile?.supplierId) {
        return reply.status(403).send({
            success: false,
            error: { code: 'FORBIDDEN', message: 'Conta de fornecedor não configurada' },
        });
    }
    const limit = req.query.limit ? Math.min(Number(req.query.limit), 20) : 5;
    const data = await getSupplierRecentSales(profile.supplierId, isNaN(limit) ? 5 : limit);
    return reply.send({ success: true, data });
}
