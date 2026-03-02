import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

// Supabase's connection pooler (port 6543) requires pgbouncer=true
// to disable prepared statements incompatible with transaction mode
function buildDatabaseUrl(): string {
    const url = process.env['DATABASE_URL'] ?? '';
    if (!url || url.includes('pgbouncer=true')) return url;
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}pgbouncer=true`;
}

export const prisma =
    globalForPrisma.prisma ??
    new PrismaClient({
        datasourceUrl: buildDatabaseUrl(),
        log: process.env['NODE_ENV'] === 'development' ? ['warn', 'error'] : ['error'],
    });

if (process.env['NODE_ENV'] !== 'production') {
    globalForPrisma.prisma = prisma;
}
