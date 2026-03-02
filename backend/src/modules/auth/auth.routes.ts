import type { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { authenticate } from '../../middlewares/auth.middleware.js';
import { authController } from './auth.controller.js';
import { authRateLimit } from '../../middlewares/rate-limit.js';

export async function authRoutes(
    app: FastifyInstance,
    _opts: FastifyPluginOptions,
): Promise<void> {
    // POST /auth/register
    app.post(
        '/register',
        {
            config: { rateLimit: authRateLimit },
            schema: {
                description: 'Cria uma nova conta de usuário',
                tags: ['Auth'],
                body: {
                    type: 'object',
                    required: ['name', 'email', 'password'],
                    properties: {
                        name: { type: 'string' },
                        email: { type: 'string', format: 'email' },
                        password: { type: 'string', minLength: 6 },
                        company: { type: 'string' },
                        phone: { type: 'string' },
                        role: { type: 'string', enum: ['comprador', 'fornecedor'] },
                    },
                },
            },
        },
        authController.register,
    );

    // POST /auth/login
    app.post(
        '/login',
        {
            config: { rateLimit: authRateLimit },
            schema: {
                description: 'Autentica o usuário e retorna tokens de sessão',
                tags: ['Auth'],
                body: {
                    type: 'object',
                    required: ['email', 'password'],
                    properties: {
                        email: { type: 'string', format: 'email' },
                        password: { type: 'string' },
                    },
                },
            },
        },
        authController.login,
    );

    // POST /auth/logout  [autenticado]
    app.post(
        '/logout',
        {
            preHandler: [authenticate],
            schema: {
                description: 'Encerra a sessão do usuário',
                tags: ['Auth'],
                security: [{ bearerAuth: [] }],
            },
        },
        authController.logout,
    );

    // POST /auth/refresh
    app.post(
        '/refresh',
        {
            schema: {
                description: 'Renova o access token usando o refresh token',
                tags: ['Auth'],
                body: {
                    type: 'object',
                    required: ['refreshToken'],
                    properties: { refreshToken: { type: 'string' } },
                },
            },
        },
        authController.refresh,
    );

    // GET /auth/me  [autenticado]
    app.get(
        '/me',
        {
            preHandler: [authenticate],
            schema: {
                description: 'Retorna o perfil completo do usuário autenticado',
                tags: ['Auth'],
                security: [{ bearerAuth: [] }],
            },
        },
        authController.me,
    );

    // PATCH /auth/me  [autenticado]
    app.patch(
        '/me',
        {
            preHandler: [authenticate],
            schema: {
                description: 'Atualiza o perfil do usuário autenticado',
                tags: ['Auth'],
                security: [{ bearerAuth: [] }],
                body: {
                    type: 'object',
                    properties: {
                        name: { type: 'string' },
                        company: { type: 'string' },
                        phone: { type: 'string' },
                    },
                },
            },
        },
        authController.updateMe,
    );
}
