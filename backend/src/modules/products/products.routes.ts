import type { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { productsController } from './products.controller.js';

export async function productsRoutes(
    app: FastifyInstance,
    _opts: FastifyPluginOptions,
): Promise<void> {
    // GET /products/categories — must be declared BEFORE /:id
    app.get(
        '/categories',
        {
            schema: {
                description: 'Lista categorias de produtos com contagem',
                tags: ['Produtos'],
            },
        },
        productsController.categories,
    );

    // GET /products
    app.get(
        '/',
        {
            schema: {
                description: 'Lista produtos com filtros, preços e ranking de fornecedores',
                tags: ['Produtos'],
                querystring: {
                    type: 'object',
                    properties: {
                        category: { type: 'string' },
                        brand: { type: 'string' },
                        model: { type: 'string' },
                        storage: { type: 'string' },
                        color: { type: 'string' },
                        supplierId: { type: 'string' },
                        minPrice: { type: 'number' },
                        maxPrice: { type: 'number' },
                        inStock: { type: 'string', enum: ['true', 'false'] },
                        sort: { type: 'string' },
                        page: { type: 'integer' },
                        limit: { type: 'integer' },
                        search: { type: 'string' },
                    },
                },
            },
        },
        productsController.list,
    );

    // GET /products/:id
    app.get(
        '/:id',
        {
            schema: {
                description: 'Retorna produto completo com ranking de fornecedores e histórico de preços',
                tags: ['Produtos'],
                params: {
                    type: 'object',
                    properties: { id: { type: 'string' } },
                    required: ['id'],
                },
            },
        },
        productsController.getById,
    );
}
