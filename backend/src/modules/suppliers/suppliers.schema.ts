import { z } from 'zod';

export const listSuppliersQuerySchema = z.object({
    category: z.string().optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),
});

export type ListSuppliersQuery = z.infer<typeof listSuppliersQuerySchema>;

// ─── Supplier Product Management (authenticated supplier) ───────────────────

export const createSupplierProductSchema = z.object({
    productName: z.string().min(1).max(200),
    brand: z.string().min(1).max(100),
    model: z.string().min(1).max(100),
    sku: z.string().min(1).max(50),
    category: z.string().min(1).max(50).default('smartphones'),
    storage: z.string().max(20).optional(),
    color: z.string().max(30).optional(),
    price: z.number().positive().max(999999),
    stock: z.number().int().min(0).max(99999),
    paymentTerms: z.string().max(100).optional(),
});

export const updateSupplierProductSchema = z.object({
    price: z.number().positive().max(999999).optional(),
    stock: z.number().int().min(0).max(99999).optional(),
    paymentTerms: z.string().max(100).optional(),
    isActive: z.boolean().optional(),
});

export type CreateSupplierProductInput = z.infer<typeof createSupplierProductSchema>;
export type UpdateSupplierProductInput = z.infer<typeof updateSupplierProductSchema>;
