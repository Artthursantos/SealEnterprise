import { z } from 'zod';

export const registerSchema = z.object({
    name: z.string().min(2, 'Nome deve ter ao menos 2 caracteres').max(100),
    email: z.string().email('E-mail inválido'),
    password: z.string().min(6, 'Senha deve ter ao menos 6 caracteres'),
    company: z.string().max(120).optional(),
    phone: z.string().max(20).optional(),
    role: z.enum(['comprador', 'fornecedor']).default('comprador'),
});

export const loginSchema = z.object({
    email: z.string().email('E-mail inválido'),
    password: z.string().min(1, 'Senha obrigatória'),
});

export const refreshSchema = z.object({
    refreshToken: z.string().min(1, 'refreshToken obrigatório'),
});

export const updateProfileSchema = z.object({
    name: z.string().min(2).max(100).optional(),
    company: z.string().max(120).optional(),
    phone: z.string().max(20).optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RefreshInput = z.infer<typeof refreshSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
