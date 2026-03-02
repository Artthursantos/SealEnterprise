import type { FastifyRequest, FastifyReply } from 'fastify';
import { suppliersService } from './suppliers.service.js';
import { listSuppliersQuerySchema } from './suppliers.schema.js';

export const suppliersController = {
    async list(request: FastifyRequest, reply: FastifyReply) {
        const query = listSuppliersQuerySchema.parse(request.query);
        const result = await suppliersService.list(query);
        return reply.send({ success: true, data: result });
    },

    async getById(request: FastifyRequest, reply: FastifyReply) {
        const { id } = request.params as { id: string };
        const supplier = await suppliersService.getById(id);
        if (!supplier) {
            return reply.status(404).send({
                success: false,
                error: { code: 'NOT_FOUND', message: 'Fornecedor não encontrado' },
            });
        }
        return reply.send({ success: true, data: supplier });
    },

    async getProducts(request: FastifyRequest, reply: FastifyReply) {
        const { id } = request.params as { id: string };
        const products = await suppliersService.getProducts(id);
        return reply.send({ success: true, data: products });
    },
};
