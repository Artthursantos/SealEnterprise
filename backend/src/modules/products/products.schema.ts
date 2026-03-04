import { z } from 'zod';

export const listProductsQuerySchema = z.object({
    category: z.string().optional(),
    brand: z.string().optional(),
    model: z.string().optional(),
    storage: z.string().optional(),
    color: z.string().optional(),
    supplierId: z.string().uuid().optional(),
    minPrice: z.coerce.number().min(0).optional(),
    maxPrice: z.coerce.number().min(0).optional(),
    inStock: z.enum(['true', 'false']).optional(),
    sort: z.enum(['price_asc', 'price_desc', 'name_asc', 'name_desc', 'newest', 'discount_desc']).default('name_asc'),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    search: z.string().optional(),
});

export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>;
