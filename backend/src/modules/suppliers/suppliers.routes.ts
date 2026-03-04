import type { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { suppliersController } from './suppliers.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';

const authHook = { preHandler: [authenticate] };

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

    // ─── Authenticated Supplier Product CRUD (must come BEFORE /:id) ──────────

    // GET /suppliers/me/products
    app.get(
        '/me/products',
        {
            ...authHook,
            schema: {
                description: 'Lista os produtos do fornecedor autenticado',
                tags: ['Fornecedores - Meus Produtos'],
            },
        },
        suppliersController.getMyProducts,
    );

    // POST /suppliers/me/products
    app.post(
        '/me/products',
        {
            ...authHook,
            schema: {
                description: 'Cadastra um novo produto para o fornecedor autenticado',
                tags: ['Fornecedores - Meus Produtos'],
            },
        },
        suppliersController.createMyProduct,
    );

    // PUT /suppliers/me/products/:id
    app.put(
        '/me/products/:id',
        {
            ...authHook,
            schema: {
                description: 'Atualiza preço/estoque de um produto do fornecedor autenticado',
                tags: ['Fornecedores - Meus Produtos'],
                params: {
                    type: 'object',
                    properties: { id: { type: 'string' } },
                    required: ['id'],
                },
            },
        },
        suppliersController.updateMyProduct,
    );

    // DELETE /suppliers/me/products/:id
    app.delete(
        '/me/products/:id',
        {
            ...authHook,
            schema: {
                description: 'Desativa um produto do fornecedor autenticado',
                tags: ['Fornecedores - Meus Produtos'],
                params: {
                    type: 'object',
                    properties: { id: { type: 'string' } },
                    required: ['id'],
                },
            },
        },
        suppliersController.deleteMyProduct,
    );

    // ─── Public routes with :id param ─────────────────────────────────────────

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
