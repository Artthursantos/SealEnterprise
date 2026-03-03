import type { FastifyRequest, FastifyReply } from 'fastify';
import { addCartItemSchema, updateCartItemSchema } from './cart.schema.js';
import {
    getCart,
    addItem,
    updateItem,
    removeItem,
    clearCart,
    getCartSummary,
} from './cart.service.js';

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

export async function getCartHandler(req: FastifyRequest, reply: FastifyReply) {
    const profileId = getProfileId(req, reply);
    if (!profileId) return;
    const data = await getCart(profileId);
    return reply.send({ success: true, data });
}

export async function addItemHandler(req: FastifyRequest, reply: FastifyReply) {
    const profileId = getProfileId(req, reply);
    if (!profileId) return;
    const input = addCartItemSchema.parse(req.body);
    const data = await addItem(profileId, input);
    return reply.status(201).send({ success: true, data });
}

export async function updateItemHandler(
    req: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
) {
    const profileId = getProfileId(req, reply);
    if (!profileId) return;
    const input = updateCartItemSchema.parse(req.body);
    const data = await updateItem(profileId, req.params.id, input);
    return reply.send({ success: true, data });
}

export async function removeItemHandler(
    req: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
) {
    const profileId = getProfileId(req, reply);
    if (!profileId) return;
    const data = await removeItem(profileId, req.params.id);
    return reply.send({ success: true, data });
}

export async function clearCartHandler(req: FastifyRequest, reply: FastifyReply) {
    const profileId = getProfileId(req, reply);
    if (!profileId) return;
    const data = await clearCart(profileId);
    return reply.send({ success: true, data });
}

export async function getCartSummaryHandler(req: FastifyRequest, reply: FastifyReply) {
    const profileId = getProfileId(req, reply);
    if (!profileId) return;
    const data = await getCartSummary(profileId);
    return reply.send({ success: true, data });
}
