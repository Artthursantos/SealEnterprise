import type { FastifyInstance } from 'fastify';
import { authenticate } from '../../middlewares/auth.middleware.js';
import {
    getCartHandler,
    addItemHandler,
    updateItemHandler,
    removeItemHandler,
    clearCartHandler,
    getCartSummaryHandler,
} from './cart.controller.js';

const authHook = { preHandler: [authenticate] };

export async function cartRoutes(app: FastifyInstance) {
    // GET /cart
    app.get('/', {
        ...authHook,
        schema: {
            description: 'Retorna o carrinho completo do usuário autenticado',
            tags: ['Cart'],
        },
        handler: getCartHandler,
    });

    // GET /cart/summary
    app.get('/summary', {
        ...authHook,
        schema: {
            description: 'Retorna resumo do carrinho (totais por fornecedor)',
            tags: ['Cart'],
        },
        handler: getCartSummaryHandler,
    });

    // POST /cart/items
    app.post('/items', {
        ...authHook,
        schema: {
            description: 'Adiciona ou incrementa um item no carrinho',
            tags: ['Cart'],
            body: {
                type: 'object',
                required: ['supplierProductId'],
                properties: {
                    supplierProductId: { type: 'string', format: 'uuid' },
                    quantity: { type: 'integer', minimum: 1, default: 1 },
                },
            },
        },
        handler: addItemHandler,
    });

    // PATCH /cart/items/:id
    app.patch('/items/:id', {
        ...authHook,
        schema: {
            description: 'Atualiza quantidade de um item (quantity=0 remove o item)',
            tags: ['Cart'],
            params: {
                type: 'object',
                properties: { id: { type: 'string' } },
                required: ['id'],
            },
            body: {
                type: 'object',
                required: ['quantity'],
                properties: {
                    quantity: { type: 'integer', minimum: 0 },
                },
            },
        },
        handler: updateItemHandler,
    });

    // DELETE /cart/items/:id
    app.delete('/items/:id', {
        ...authHook,
        schema: {
            description: 'Remove um item do carrinho',
            tags: ['Cart'],
            params: {
                type: 'object',
                properties: { id: { type: 'string' } },
                required: ['id'],
            },
        },
        handler: removeItemHandler,
    });

    // DELETE /cart
    app.delete('/', {
        ...authHook,
        schema: {
            description: 'Limpa todo o carrinho',
            tags: ['Cart'],
        },
        handler: clearCartHandler,
    });
}
