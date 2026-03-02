import { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';

interface ApiError {
    code: string;
    message: string;
    fields?: Record<string, string>;
}

export function errorHandler(
    error: FastifyError | ZodError | Error,
    _request: FastifyRequest,
    reply: FastifyReply,
): void {
    // Erros de validação do Zod
    if (error instanceof ZodError) {
        const fields: Record<string, string> = {};
        for (const issue of error.issues) {
            fields[issue.path.join('.')] = issue.message;
        }
        const apiError: ApiError = {
            code: 'VALIDATION_ERROR',
            message: 'Dados inválidos na requisição',
            fields,
        };
        reply.status(400).send({ success: false, error: apiError });
        return;
    }

    // Erros do Fastify com statusCode
    if ('statusCode' in error && typeof (error as FastifyError).statusCode === 'number') {
        const fastifyError = error as FastifyError;
        const statusCode = fastifyError.statusCode ?? 500;

        if (statusCode === 400) {
            reply.status(400).send({
                success: false,
                error: { code: 'BAD_REQUEST', message: fastifyError.message },
            });
            return;
        }

        if (statusCode === 401) {
            reply.status(401).send({
                success: false,
                error: { code: 'UNAUTHORIZED', message: fastifyError.message || 'Não autenticado' },
            });
            return;
        }

        if (statusCode === 403) {
            reply.status(403).send({
                success: false,
                error: { code: 'FORBIDDEN', message: fastifyError.message || 'Acesso negado' },
            });
            return;
        }

        if (statusCode === 404) {
            reply.status(404).send({
                success: false,
                error: { code: 'NOT_FOUND', message: fastifyError.message || 'Recurso não encontrado' },
            });
            return;
        }
    }

    // Erros inesperados — não expor stack em produção
    const isDev = process.env['NODE_ENV'] !== 'production';
    const message = isDev ? error.message : 'Erro interno do servidor';

    console.error('[Unhandled Error]', error);

    reply.status(500).send({
        success: false,
        error: {
            code: 'INTERNAL_ERROR',
            message,
            ...(isDev && { stack: error.stack }),
        },
    });
}
