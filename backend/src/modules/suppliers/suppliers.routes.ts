import type { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { suppliersController } from './suppliers.controller.js';

export async function suppliersRoutes(
    app: FastifyInstance,
    _opts: FastifyPluginOptions,
): Promise<void> {
    // GET /suppliers
    app.get(
        '/',
        {
            schema: {
                description: 'Lista fornecedores ativos com rating e contagem de produtos',
                tags: ['Fornecedores'],
                querystring: {
                    type: 'object',
                    properties: {
                        category: { type: 'string' },
                        page: { type: 'integer' },
                        limit: { type: 'integer' },
                    },
                },
            },
        },
        suppliersController.list,
    );

    // GET /suppliers/:id
    app.get(
        '/:id',
        {
            schema: {
                description: 'Retorna fornecedor completo',
                tags: ['Fornecedores'],
                params: {
                    type: 'object',
                    properties: { id: { type: 'string' } },
                    required: ['id'],
                },
            },
        },
        suppliersController.getById,
    );

    // GET /suppliers/:id/products
    app.get(
        '/:id/products',
        {
            schema: {
                description: 'Lista produtos de um fornecedor específico',
                tags: ['Fornecedores'],
                params: {
                    type: 'object',
                    properties: { id: { type: 'string' } },
                    required: ['id'],
                },
            },
        },
        suppliersController.getProducts,
    );
}
