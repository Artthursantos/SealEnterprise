import { z } from 'zod';

export const createOrderSchema = z.object({
    supplierId: z.string().uuid({ message: 'supplierId deve ser um UUID válido' }),
    items: z
        .array(
            z.object({
                supplierProductId: z.string().uuid(),
                quantity: z.number().int().min(1).max(999),
            }),
        )
        .min(1, { message: 'O pedido deve ter pelo menos 1 item' }),
    notes: z.string().max(500).optional(),
});

export const updateOrderStatusSchema = z.object({
    status: z.enum(['pending', 'confirmed', 'in_transit', 'delivered', 'cancelled']),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
