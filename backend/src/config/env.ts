import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';
import { z } from 'zod';

// Garante que .env seja carregado do diretório do backend independente do cwd
const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, '../../.env') });

const envSchema = z.object({
    // Supabase
    SUPABASE_URL: z.string().url('SUPABASE_URL deve ser uma URL válida'),
    SUPABASE_ANON_KEY: z.string().min(1, 'SUPABASE_ANON_KEY é obrigatória'),
    SUPABASE_SERVICE_ROLE_KEY: z.string().min(1, 'SUPABASE_SERVICE_ROLE_KEY é obrigatória'),

    // Banco de dados
    DATABASE_URL: z.string().min(1, 'DATABASE_URL é obrigatória'),
    DIRECT_URL: z.string().min(1, 'DIRECT_URL é obrigatória'),

    // Redis
    REDIS_URL: z.string().default('redis://localhost:6379'),
    UPSTASH_REDIS_REST_URL: z.string().optional(),
    UPSTASH_REDIS_REST_TOKEN: z.string().optional(),

    // App
    PORT: z.coerce.number().default(3333),
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    JWT_SECRET: z.string().min(1, 'JWT_SECRET é obrigatório'),
    FRONTEND_URL: z.string().url().default('http://localhost:3000'),

    // Resend (opcional)
    RESEND_API_KEY: z.string().optional(),
    EMAIL_FROM: z.string().email().default('noreply@sealenterprise.com.br'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
    const issues = parsed.error.issues
        .map((e) => `  • ${e.path.join('.')}: ${e.message}`)
        .join('\n');
    console.error(`\n❌ Variáveis de ambiente inválidas ou ausentes:\n${issues}\n`);
}

// Cast seguro — o process.exit acima garante que `parsed.data` existe aqui
export const env = parsed.data as z.infer<typeof envSchema>;
