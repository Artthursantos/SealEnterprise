import type { FastifyInstance } from 'fastify';
import {
    bestPricesHandler,
    rankingHandler,
    priceHistoryHandler,
} from './pricing.controller.js';

export async function pricingRoutes(app: FastifyInstance) {
    app.get('/best-prices', {
        schema: {
            description: 'Top N produtos com melhor preço do momento',
            tags: ['Pricing'],
            querystring: {
                type: 'object',
                properties: {
                    limit: { type: 'integer', default: 10 },
                    category: { type: 'string' },
                },
            },
        },
        handler: bestPricesHandler,
    });

    app.get('/ranking/:productId', {
        schema: {
            description: 'Ranking de fornecedores para um produto',
            tags: ['Pricing'],
            params: {
                type: 'object',
                properties: { productId: { type: 'string' } },
                required: ['productId'],
            },
        },
        handler: rankingHandler,
    });

    app.get('/history/:supplierProductId', {
        schema: {
            description: 'Histórico de preços de um SupplierProduct',
            tags: ['Pricing'],
            params: {
                type: 'object',
                properties: { supplierProductId: { type: 'string' } },
                required: ['supplierProductId'],
            },
            querystring: {
                type: 'object',
                properties: { days: { type: 'integer', default: 30 } },
            },
        },
        handler: priceHistoryHandler,
    });
}
