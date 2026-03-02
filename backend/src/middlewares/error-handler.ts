import { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';

interface ApiError {
    code: string;
    message: string;
    fields?: Record<string, string>;
}

// Erros de domínio lançados pelos services com statusCode + code custom
interface DomainError extends Error {
    statusCode?: number;
    code?: string;
}

function codeFromStatus(status: number): string {
    const map: Record<number, string> = {
        400: 'BAD_REQUEST',
        401: 'UNAUTHORIZED',
        403: 'FORBIDDEN',
        404: 'NOT_FOUND',
        409: 'CONFLICT',
        422: 'UNPROCESSABLE',
        429: 'TOO_MANY_REQUESTS',
    };
    return map[status] ?? 'ERROR';
}

export function errorHandler(
    error: FastifyError | ZodError | DomainError,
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

    // Qualquer erro com statusCode (FastifyError ou DomainError do service)
    const status = (error as DomainError).statusCode;
    if (typeof status === 'number') {
        const code = (error as DomainError).code ?? codeFromStatus(status);
        reply.status(status).send({
            success: false,
            error: { code, message: error.message },
        });
        return;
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
