import type { FastifyRequest, FastifyReply } from 'fastify';
import { productsService } from './products.service.js';
import { listProductsQuerySchema } from './products.schema.js';

export const productsController = {
    async list(request: FastifyRequest, reply: FastifyReply) {
        const query = listProductsQuerySchema.parse(request.query);
        const result = await productsService.list(query);
        return reply.send({ success: true, data: result });
    },

    async categories(_request: FastifyRequest, reply: FastifyReply) {
        const result = await productsService.categories();
        return reply.send({ success: true, data: result });
    },

    async getById(request: FastifyRequest, reply: FastifyReply) {
        const { id } = request.params as { id: string };
        const product = await productsService.getById(id);
        if (!product) {
            return reply.status(404).send({
                success: false,
                error: { code: 'NOT_FOUND', message: 'Produto não encontrado' },
            });
        }
        return reply.send({ success: true, data: product });
    },
};
