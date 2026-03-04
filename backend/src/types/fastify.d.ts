import { User } from '@supabase/supabase-js';

// Augmenta os tipos do Fastify para incluir `user` e `profile` na request
declare module 'fastify' {
    interface FastifyRequest {
        user?: User;
        profile?: {
            id: string;
            userId: string;
            name: string;
            company: string | null;
            phone: string | null;
            role: string;
            supplierId: string | null;
            planId: string | null;
            createdAt: Date;
            updatedAt: Date;
            plan: {
                id: string;
                name: string;
                slug: string;
                priceMonthly: import('@prisma/client').Prisma.Decimal;
                features: import('@prisma/client').Prisma.JsonValue;
                isActive: boolean;
            } | null;
        } | null;
    }
}
