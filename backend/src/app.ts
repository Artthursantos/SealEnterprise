import Fastify, { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { errorHandler } from './middlewares/error-handler.js';
import { defaultRateLimit } from './middlewares/rate-limit.js';
import { env } from './config/env.js';

export async function buildApp(): Promise<FastifyInstance> {
    const app = Fastify({
        logger:
            env.NODE_ENV === 'development'
                ? { level: 'info', transport: { target: 'pino-pretty', options: { colorize: true } } }
                : { level: 'warn' },
    });

    // Segurança: headers HTTP
    await app.register(helmet, {
        contentSecurityPolicy: false, // Desativado para não bloquear Swagger UI
    });

    // CORS — aceita apenas o frontend configurado
    await app.register(cors, {
        origin: [env.FRONTEND_URL, 'http://localhost:3000', 'http://localhost:3001'],
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
        credentials: true,
    });

    // Rate limiting global
    await app.register(rateLimit, {
        global: true,
        ...defaultRateLimit,
    });

    // Documentação Swagger
    await app.register(swagger, {
        openapi: {
            info: {
                title: 'Seal Enterprise API',
                description: 'API do sistema B2B de atacado Seal Enterprise',
                version: '1.0.0',
            },
            servers: [{ url: `http://localhost:${env.PORT}` }],
            components: {
                securitySchemes: {
                    bearerAuth: {
                        type: 'http',
                        scheme: 'bearer',
                        bearerFormat: 'JWT',
                    },
                },
            },
        },
    });

    await app.register(swaggerUi, {
        routePrefix: '/docs',
        uiConfig: {
            docExpansion: 'list',
            deepLinking: true,
        },
    });

    // Handler global de erros
    app.setErrorHandler(errorHandler);

    // 404 handler
    app.setNotFoundHandler((_request, reply) => {
        reply.status(404).send({
            success: false,
            error: { code: 'NOT_FOUND', message: 'Rota não encontrada' },
        });
    });

    return app;
}
