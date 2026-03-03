import type { FastifyRequest, FastifyReply } from 'fastify';
import { bestPricesQuerySchema, priceHistoryQuerySchema } from './pricing.schema.js';
import {
    getRankingByProduct,
    getBestPricesCatalog,
    getPriceHistory,
} from './pricing.service.js';
import { ZodError } from 'zod';

export async function bestPricesHandler(req: FastifyRequest, reply: FastifyReply) {
    const query = bestPricesQuerySchema.parse(req.query);
    const data = await getBestPricesCatalog(query);
    return reply.send({ success: true, data });
}

export async function rankingHandler(
    req: FastifyRequest<{ Params: { productId: string } }>,
    reply: FastifyReply,
) {
    const { productId } = req.params;
    const data = await getRankingByProduct(productId);
    return reply.send({ success: true, data });
}

export async function priceHistoryHandler(
    req: FastifyRequest<{ Params: { supplierProductId: string } }>,
    reply: FastifyReply,
) {
    const { supplierProductId } = req.params;
    const query = priceHistoryQuerySchema.parse(req.query);
    const data = await getPriceHistory(supplierProductId, query.days);
    return reply.send({ success: true, data });
}
