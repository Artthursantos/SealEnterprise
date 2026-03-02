import { FastifyReply, FastifyRequest } from 'fastify';
import { getSupabaseAdmin } from '../config/supabase.js';
import { prisma } from '../config/prisma.js';

export async function authenticate(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const authHeader = request.headers['authorization'];

    if (!authHeader?.startsWith('Bearer ')) {
        reply.status(401).send({
            success: false,
            error: { code: 'UNAUTHORIZED', message: 'Token de autenticação ausente' },
        });
        return;
    }

    const token = authHeader.slice(7);

    try {
        const supabase = getSupabaseAdmin();
        const { data, error } = await supabase.auth.getUser(token);

        if (error || !data.user) {
            reply.status(401).send({
                success: false,
                error: { code: 'UNAUTHORIZED', message: 'Token inválido ou expirado' },
            });
            return;
        }

        // Busca o perfil no banco
        const profile = await prisma.profile.findUnique({
            where: { userId: data.user.id },
            include: { plan: true },
        });

        // Injeta user + profile na request
        (request as FastifyRequest & { user: typeof data.user; profile: typeof profile }).user =
            data.user;
        (request as FastifyRequest & { user: typeof data.user; profile: typeof profile }).profile =
            profile;
    } catch (err) {
        request.log.error(err, 'Erro ao validar token');
        reply.status(401).send({
            success: false,
            error: { code: 'UNAUTHORIZED', message: 'Falha na autenticação' },
        });
    }
}
