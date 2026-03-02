import type { FastifyRequest, FastifyReply } from 'fastify';
import { authService } from './auth.service.js';
import {
    registerSchema,
    loginSchema,
    refreshSchema,
    updateProfileSchema,
} from './auth.schema.js';

export const authController = {
    async register(request: FastifyRequest, reply: FastifyReply) {
        const input = registerSchema.parse(request.body);
        const result = await authService.register(input);
        return reply.status(201).send({ success: true, data: result });
    },

    async login(request: FastifyRequest, reply: FastifyReply) {
        const input = loginSchema.parse(request.body);
        const result = await authService.login(input);
        return reply.send({ success: true, data: result });
    },

    async logout(request: FastifyRequest, reply: FastifyReply) {
        const authHeader = request.headers['authorization'];
        const token = authHeader?.slice(7) ?? '';
        if (token) await authService.logout(token);
        return reply.send({ success: true, message: 'Sessão encerrada' });
    },

    async refresh(request: FastifyRequest, reply: FastifyReply) {
        const input = refreshSchema.parse(request.body);
        const result = await authService.refresh(input);
        return reply.send({ success: true, data: result });
    },

    async me(request: FastifyRequest, reply: FastifyReply) {
        const userId = request.user!.id;
        const profile = await authService.getMe(userId);
        return reply.send({ success: true, data: profile });
    },

    async updateMe(request: FastifyRequest, reply: FastifyReply) {
        const userId = request.user!.id;
        const input = updateProfileSchema.parse(request.body);
        const profile = await authService.updateMe(userId, input);
        return reply.send({ success: true, data: profile });
    },
};
