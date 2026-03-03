import { z } from 'zod';

export const bestPricesQuerySchema = z.object({
    limit: z.coerce.number().int().min(1).max(50).default(10),
    category: z.string().optional(),
});

export const priceHistoryQuerySchema = z.object({
    days: z.coerce.number().int().min(1).max(365).default(30),
});

export type BestPricesQuery = z.infer<typeof bestPricesQuerySchema>;
export type PriceHistoryQuery = z.infer<typeof priceHistoryQuerySchema>;
