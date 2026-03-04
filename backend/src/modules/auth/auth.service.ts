import { getSupabaseAdmin } from '../../config/supabase.js';
import { prisma } from '../../config/prisma.js';
import type { RegisterInput, LoginInput, RefreshInput, UpdateProfileInput } from './auth.schema.js';

// ─── Helpers ────────────────────────────────────────────────────────────────

function formatMemberSince(date: Date): string {
    return date.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' });
}

function slugify(text: string): string {
    return text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
}

function buildUserPayload(supabaseUser: { id: string; email?: string }, profile: {
    name: string;
    company: string | null;
    phone: string | null;
    role: string;
    planId: string | null;
    supplierId: string | null;
    createdAt: Date;
    plan: { name: string } | null;
}) {
    return {
        id: supabaseUser.id,
        email: supabaseUser.email ?? '',
        name: profile.name,
        company: profile.company ?? undefined,
        phone: profile.phone ?? undefined,
        role: profile.role,
        planId: profile.planId ?? undefined,
        planName: profile.plan?.name ?? 'Básico',
        memberSince: formatMemberSince(profile.createdAt),
        supplierId: profile.supplierId ?? undefined,
    };
}

// ─── Service ────────────────────────────────────────────────────────────────

export class AuthService {
    private supabase = getSupabaseAdmin();

    async register(input: RegisterInput) {
        // 1. Cria usuário no Supabase Auth
        const { data: authData, error: authError } = await this.supabase.auth.admin.createUser({
            email: input.email,
            password: input.password,
            email_confirm: true, // confirma automaticamente em dev
            user_metadata: { name: input.name, role: input.role, company: input.company },
        });

        if (authError || !authData.user) {
            if (authError?.message?.toLowerCase().includes('already registered') || authError?.message?.toLowerCase().includes('already been registered')) {
                throw Object.assign(new Error('E-mail já cadastrado'), { statusCode: 409, code: 'EMAIL_TAKEN' });
            }
            throw Object.assign(new Error(authError?.message ?? 'Erro ao criar usuário'), { statusCode: 400, code: 'AUTH_ERROR' });
        }

        const sbUser = authData.user;

        // 2. Cria/atualiza Profile no banco (o trigger já pode ter criado com dados básicos)
        let profile = await prisma.profile.upsert({
            where: { userId: sbUser.id },
            create: {
                userId: sbUser.id,
                name: input.name,
                company: input.company ?? null,
                phone: input.phone ?? null,
                role: input.role,
            },
            update: {
                // Overwrite com os dados completos que o usuário forneceu
                name: input.name,
                company: input.company ?? null,
                phone: input.phone ?? null,
                role: input.role,
            },
            include: { plan: true },
        });

        // 2b. Se for fornecedor, cria a entidade Supplier e vincula ao profile
        if (input.role === 'fornecedor' && !profile.supplierId) {
            const supplierName = input.company || input.name;
            const baseSlug = slugify(supplierName);
            // Garante slug único adicionando sufixo se necessário
            let slug = baseSlug;
            let attempt = 0;
            while (await prisma.supplier.findUnique({ where: { slug } })) {
                attempt++;
                slug = `${baseSlug}-${attempt}`;
            }

            const supplier = await prisma.supplier.create({
                data: {
                    name: supplierName,
                    slug,
                    category: 'general',
                },
            });

            profile = await prisma.profile.update({
                where: { id: profile.id },
                data: { supplierId: supplier.id },
                include: { plan: true },
            });
        }

        // 3. Gera session via signInWithPassword para retornar tokens
        const { data: sessionData, error: sessionError } = await this.supabase.auth.signInWithPassword({
            email: input.email,
            password: input.password,
        });

        if (sessionError || !sessionData.session) {
            // Registro OK, mas não conseguiu gerar session — retorna sem session
            return {
                user: buildUserPayload(sbUser, profile),
                session: null,
                profile,
            };
        }

        return {
            user: buildUserPayload(sbUser, profile),
            session: {
                accessToken: sessionData.session.access_token,
                refreshToken: sessionData.session.refresh_token,
                expiresAt: sessionData.session.expires_at,
            },
            profile,
        };
    }

    async login(input: LoginInput) {
        const { data, error } = await this.supabase.auth.signInWithPassword({
            email: input.email,
            password: input.password,
        });

        if (error || !data.user || !data.session) {
            throw Object.assign(
                new Error('E-mail ou senha inválidos'),
                { statusCode: 401, code: 'INVALID_CREDENTIALS' },
            );
        }

        // Busca ou cria Profile
        let profile = await prisma.profile.findUnique({
            where: { userId: data.user.id },
            include: { plan: true },
        });

        if (!profile) {
            const metadata = data.user.user_metadata as Record<string, string> | undefined;
            profile = await prisma.profile.create({
                data: {
                    userId: data.user.id,
                    name: metadata?.['name'] ?? data.user.email?.split('@')[0] ?? 'Usuário',
                    role: (metadata?.['role'] as 'comprador' | 'fornecedor') ?? 'comprador',
                    company: metadata?.['company'] ?? null,
                    phone: null,
                },
                include: { plan: true },
            });
        }

        return {
            user: buildUserPayload(data.user, profile),
            session: {
                accessToken: data.session.access_token,
                refreshToken: data.session.refresh_token,
                expiresAt: data.session.expires_at,
            },
            profile,
        };
    }

    async logout(accessToken: string) {
        // Revoga o token no Supabase
        await this.supabase.auth.admin.signOut(accessToken);
    }

    async refresh(input: RefreshInput) {
        const { data, error } = await this.supabase.auth.refreshSession({
            refresh_token: input.refreshToken,
        });

        if (error || !data.session) {
            throw Object.assign(
                new Error('Refresh token inválido ou expirado'),
                { statusCode: 401, code: 'INVALID_REFRESH_TOKEN' },
            );
        }

        return {
            session: {
                accessToken: data.session.access_token,
                refreshToken: data.session.refresh_token,
                expiresAt: data.session.expires_at,
            },
        };
    }

    async getMe(userId: string) {
        const profile = await prisma.profile.findUnique({
            where: { userId },
            include: { plan: true, subscription: true },
        });

        if (!profile) {
            throw Object.assign(new Error('Perfil não encontrado'), { statusCode: 404, code: 'PROFILE_NOT_FOUND' });
        }

        return profile;
    }

    async updateMe(userId: string, input: UpdateProfileInput) {
        const profile = await prisma.profile.update({
            where: { userId },
            data: {
                ...(input.name !== undefined && { name: input.name }),
                ...(input.company !== undefined && { company: input.company }),
                ...(input.phone !== undefined && { phone: input.phone }),
            },
            include: { plan: true },
        });

        return profile;
    }
}

export const authService = new AuthService();
