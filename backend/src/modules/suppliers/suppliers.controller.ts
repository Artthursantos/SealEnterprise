import type { FastifyRequest, FastifyReply } from 'fastify';
import { suppliersService } from './suppliers.service.js';
import { listSuppliersQuerySchema, createSupplierProductSchema, updateSupplierProductSchema } from './suppliers.schema.js';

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

    // ─── My Products (authenticated supplier) ────────────────────────────────

    async getMyProducts(request: FastifyRequest, reply: FastifyReply) {
        const profile = (request as FastifyRequest & { profile: { supplierId: string | null; role: string } }).profile;
        if (!profile?.supplierId) {
            return reply.status(403).send({
                success: false,
                error: { code: 'FORBIDDEN', message: 'Conta de fornecedor não configurada' },
            });
        }
        const products = await suppliersService.getMyProducts(profile.supplierId);
        return reply.send({ success: true, data: products });
    },

    async createMyProduct(request: FastifyRequest, reply: FastifyReply) {
        const profile = (request as FastifyRequest & { profile: { supplierId: string | null; role: string } }).profile;
        if (!profile?.supplierId) {
            return reply.status(403).send({
                success: false,
                error: { code: 'FORBIDDEN', message: 'Conta de fornecedor não configurada' },
            });
        }
        const input = createSupplierProductSchema.parse(request.body);
        const product = await suppliersService.createMyProduct(profile.supplierId, input);
        return reply.status(201).send({ success: true, data: product });
    },

    async updateMyProduct(request: FastifyRequest, reply: FastifyReply) {
        const profile = (request as FastifyRequest & { profile: { supplierId: string | null; role: string } }).profile;
        if (!profile?.supplierId) {
            return reply.status(403).send({
                success: false,
                error: { code: 'FORBIDDEN', message: 'Conta de fornecedor não configurada' },
            });
        }
        const { id } = request.params as { id: string };
        const input = updateSupplierProductSchema.parse(request.body);
        const product = await suppliersService.updateMyProduct(profile.supplierId, id, input);
        return reply.send({ success: true, data: product });
    },

    async deleteMyProduct(request: FastifyRequest, reply: FastifyReply) {
        const profile = (request as FastifyRequest & { profile: { supplierId: string | null; role: string } }).profile;
        if (!profile?.supplierId) {
            return reply.status(403).send({
                success: false,
                error: { code: 'FORBIDDEN', message: 'Conta de fornecedor não configurada' },
            });
        }
        const { id } = request.params as { id: string };
        await suppliersService.deleteMyProduct(profile.supplierId, id);
        return reply.send({ success: true, message: 'Produto desativado com sucesso' });
    },
};
