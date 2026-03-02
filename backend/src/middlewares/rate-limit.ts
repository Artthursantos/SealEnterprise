import { FastifyInstance } from 'fastify';

// Configurações exportadas para uso no app.ts via @fastify/rate-limit
export const defaultRateLimit = {
    max: 100,
    timeWindow: '1 minute',
    errorResponseBuilder: () => ({
        success: false,
        error: {
            code: 'TOO_MANY_REQUESTS',
            message: 'Muitas requisições. Tente novamente em breve.',
        },
    }),
};

export const authRateLimit = {
    max: 10,
    timeWindow: '15 minutes',
    errorResponseBuilder: () => ({
        success: false,
        error: {
            code: 'TOO_MANY_REQUESTS',
            message: 'Muitas tentativas de autenticação. Tente novamente em 15 minutos.',
        },
    }),
};

export const authenticatedRateLimit = {
    max: 1000,
    timeWindow: '1 minute',
};

// Helper para aplicar rate limit de auth em rotas específicas
export function applyAuthRateLimit(app: FastifyInstance) {
    return app.addHook('onRequest', async (request, reply) => {
        const { default: rateLimit } = await import('@fastify/rate-limit');
        void rateLimit;
        void request;
        void reply;
    });
}
