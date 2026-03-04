import { z } from 'zod';

export const listSuppliersQuerySchema = z.object({
    category: z.string().optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),
});

export type ListSuppliersQuery = z.infer<typeof listSuppliersQuerySchema>;
