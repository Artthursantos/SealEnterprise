import type { FastifyRequest, FastifyReply } from 'fastify';
import { createOrderSchema, updateOrderStatusSchema } from './order.schema.js';
import {
    createOrder,
    getOrders,
    getOrderById,
    updateOrderStatus,
} from './order.service.js';

function getProfileId(req: FastifyRequest, reply: FastifyReply): string | null {
    const profileId = req.profile?.id;
    if (!profileId) {
        reply.status(401).send({
            success: false,
            error: { code: 'UNAUTHORIZED', message: 'Perfil não encontrado' },
        });
        return null;
    }
    return profileId;
}

// POST /orders
export async function createOrderHandler(req: FastifyRequest, reply: FastifyReply) {
    const profileId = getProfileId(req, reply);
    if (!profileId) return;

    const input = createOrderSchema.parse(req.body);
    const data = await createOrder(profileId, input);

    return reply.status(201).send({ success: true, data });
}

// GET /orders
export async function getOrdersHandler(
    req: FastifyRequest<{ Querystring: { status?: string; page?: string } }>,
    reply: FastifyReply,
) {
    const profileId = getProfileId(req, reply);
    if (!profileId) return;

    const page = Math.max(1, parseInt(req.query.page ?? '1', 10));
    const data = await getOrders(profileId, req.query.status, page);

    return reply.send({
        success: true,
        data: data.orders,
        meta: {
            total: data.total,
            page: data.page,
            limit: data.limit,
            hasMore: data.hasMore,
        },
    });
}

// GET /orders/:id
export async function getOrderByIdHandler(
    req: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
) {
    const profileId = getProfileId(req, reply);
    if (!profileId) return;

    const data = await getOrderById(profileId, req.params.id);
    return reply.send({ success: true, data });
}

// PATCH /orders/:id/status  (admin only check is role-based)
export async function updateOrderStatusHandler(
    req: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
) {
    const profileId = getProfileId(req, reply);
    if (!profileId) return;

    if (req.profile?.role !== 'admin') {
        return reply.status(403).send({
            success: false,
            error: { code: 'FORBIDDEN', message: 'Acesso restrito a administradores' },
        });
    }

    const input = updateOrderStatusSchema.parse(req.body);
    const data = await updateOrderStatus(req.params.id, input);

    return reply.send({ success: true, data });
}
