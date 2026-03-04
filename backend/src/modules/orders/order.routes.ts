import type { FastifyInstance } from 'fastify';
import { authenticate } from '../../middlewares/auth.middleware.js';
import {
    createOrderHandler,
    getOrdersHandler,
    getOrderByIdHandler,
    updateOrderStatusHandler,
} from './order.controller.js';

const authHook = { preHandler: [authenticate] };

export async function ordersRoutes(app: FastifyInstance) {
    // POST /orders
    app.post('/', { ...authHook, handler: createOrderHandler });

    // GET /orders
    app.get('/', { ...authHook, handler: getOrdersHandler });

    // GET /orders/:id
    app.get('/:id', { ...authHook, handler: getOrderByIdHandler });

    // PATCH /orders/:id/status
    app.patch('/:id/status', { ...authHook, handler: updateOrderStatusHandler });
}
