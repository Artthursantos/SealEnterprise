"use client";

import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import type { UserProfile } from "@/types/user";
import type { StatusAprovacao } from "@/types/lojista";

export interface AppUser {
    id: string;
    email: string;
    name: string;
    company?: string;
    phone?: string;
}

type SignUpParams = {
    email: string;
    password: string;
    lojista: {
        cnpj: string;
        razao_social: string;
        nome_fantasia: string;
        inscricao_estadual: string;
        inscricao_municipal: string | null;
        cep: string;
        rua: string;
        numero: string;
        complemento: string | null;
        bairro: string;
        cidade: string;
        estado_uf: string;
        nome_titular: string;
        email: string;
        telefone: string;
    };
};

type UserMetadata = Record<string, unknown> & {
    name?: string;
    company?: string;
    phone?: string;
    lojista?: SignUpParams["lojista"];
};

async function getOrCreateRetailerContext(params: {
    supabase: ReturnType<typeof createClient>;
    userId: string;
    userMetadata: UserMetadata | null;
}): Promise<{ estadoUf: string; statusAprovacao: StatusAprovacao } | null> {
    const { supabase, userId, userMetadata } = params;

    const { data: existing } = await supabase
        .from("lojistas")
        .select("estado_uf, status_aprovacao")
        .eq("id", userId)
        .maybeSingle();

    if (existing) {
        return {
            estadoUf: (existing.estado_uf as string) || "",
            statusAprovacao: (existing.status_aprovacao as StatusAprovacao) || "pendente",
        };
    }

    const lojistaFromMeta = userMetadata?.lojista;
    if (!lojistaFromMeta) return null;

    const { error: insertError } = await supabase.from("lojistas").insert({
        id: userId,
        ...lojistaFromMeta,
    });

    if (insertError) {
        // Se já existir (corrida), só tenta ler novamente.
    }

    const { data: after } = await supabase
        .from("lojistas")
        .select("estado_uf, status_aprovacao")
        .eq("id", userId)
        .maybeSingle();

    return after
        ? {
            estadoUf: (after.estado_uf as string) || "",
            statusAprovacao: (after.status_aprovacao as StatusAprovacao) || "pendente",
        }
        : null;
}

function mapProfile(row: {
    id: string;
    name: string;
    company: string | null;
    phone: string | null;
    role: string | null;
    created_at: string | null;
}): UserProfile {
    return {
        id: row.id,
        name: row.name,
        company: row.company ?? undefined,
        phone: row.phone ?? undefined,
        role: row.role ?? "user",
        createdAt: row.created_at ?? "",
    };
}

/**
 * Lê o perfil do usuário; se ainda não existir (caso típico do cadastro com
 * confirmação por e-mail, onde o insert não roda no signUp por não haver
 * sessão), cria a partir dos dados em user_metadata. Idempotente — funciona
 * com ou sem trigger de criação de perfil no banco.
 */
async function getOrCreateProfile(params: {
    supabase: ReturnType<typeof createClient>;
    userId: string;
    userMetadata: UserMetadata | null;
}): Promise<UserProfile | null> {
    const { supabase, userId, userMetadata } = params;

    const { data: existing } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .maybeSingle();

    if (existing) return mapProfile(existing);

    await supabase.from("profiles").upsert({
        id: userId,
        name: userMetadata?.name ?? "",
        company: userMetadata?.company ?? null,
        phone: userMetadata?.phone ?? null,
        role: "user",
    });

    const { data: after } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .maybeSingle();

    return after ? mapProfile(after) : null;
}

interface AuthState {
    user: AppUser | null;
    profile: UserProfile | null;
    retailer: {
        estadoUf: string;
        statusAprovacao: StatusAprovacao;
    } | null;
    loading: boolean;
    setUser: (user: AppUser | null) => void;
    signIn: (email: string, password: string) => Promise<{ error: string | null }>;
    signUp: (params: SignUpParams) => Promise<{ error: string | null; confirmed: boolean }>;
    signOut: () => Promise<void>;
    loadSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()((set) => ({
    user: null,
    profile: null,
    retailer: null,
    loading: true,

    setUser: (user) => set({ user }),

    loadSession: async () => {
        const supabase = createClient();
        const { data: { session } } = await supabase.auth.getSession();

        if (!session) {
            set({ user: null, profile: null, retailer: null, loading: false });
            return;
        }

        const u = session.user;
        const userMeta = (u.user_metadata ?? {}) as unknown as UserMetadata;

        // Busca (ou cria, se ainda não existir) o perfil do usuário.
        const profile = await getOrCreateProfile({
            supabase,
            userId: u.id,
            userMetadata: userMeta,
        });

        const retailer = await getOrCreateRetailerContext({
            supabase,
            userId: u.id,
            userMetadata: userMeta,
        });

        set({
            loading: false,
            user: {
                id: u.id,
                email: u.email ?? "",
                name: profile?.name ?? userMeta.name ?? "",
                company: profile?.company,
                phone: profile?.phone,
            },
            profile,
            retailer,
        });
    },

    signIn: async (email, password) => {
        const supabase = createClient();
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });

        if (error || !data.session) {
            const notConfirmed =
                error?.code === "email_not_confirmed" ||
                error?.message?.toLowerCase().includes("email not confirmed");
            if (notConfirmed) {
                return {
                    error: "Confirme seu e-mail antes de entrar. Verifique sua caixa de entrada (e o spam).",
                };
            }
            return { error: "E-mail ou senha inválidos." };
        }

        const u = data.user;
        const userMeta = (u.user_metadata ?? {}) as unknown as UserMetadata;
        const { data: profileData } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", u.id)
            .single();

        const profile: UserProfile | null = profileData
            ? {
                id: profileData.id,
                name: profileData.name,
                company: profileData.company ?? undefined,
                phone: profileData.phone ?? undefined,
                role: profileData.role ?? "user",
                createdAt: profileData.created_at ?? "",
            }
            : null;

        const retailer = await getOrCreateRetailerContext({
            supabase,
            userId: u.id,
            userMetadata: userMeta,
        });

        set({
            user: {
                id: u.id,
                email: u.email ?? "",
                name: profile?.name ?? userMeta.name ?? "",
                company: profile?.company,
                phone: profile?.phone,
            },
            profile,
            retailer,
        });

        return { error: null };
    },

    signUp: async ({ email, password, lojista }) => {
        const supabase = createClient();
        const emailRedirectTo =
            typeof window !== "undefined"
                ? `${window.location.origin}/auth/callback?next=/dashboard`
                : undefined;
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                emailRedirectTo,
                data: {
                    name: lojista.nome_titular,
                    company: lojista.nome_fantasia ?? null,
                    phone: lojista.telefone ?? null,
                    lojista,
                },
            },
        });

        if (error) {
            if (error.message.includes("already registered"))
                return { error: "E-mail já cadastrado.", confirmed: false };
            return { error: error.message, confirmed: false };
        }

        // Auto-confirm: session exists immediately after signUp
        if (data.session) {
            const u = data.user!;
            const userMeta = (u.user_metadata ?? {}) as unknown as UserMetadata;

            // Tenta criar perfil e lojista (pode depender de RLS do projeto)
            await supabase.from("profiles").upsert({
                id: u.id,
                name: lojista.nome_titular,
                company: lojista.nome_fantasia,
                phone: lojista.telefone,
                role: "user",
            });

            await supabase.from("lojistas").insert({
                id: u.id,
                ...lojista,
            });

            const { data: profileData } = await supabase
                .from("profiles")
                .select("*")
                .eq("id", u.id)
                .single();

            const profile: UserProfile | null = profileData
                ? {
                    id: profileData.id,
                    name: profileData.name,
                    company: profileData.company ?? undefined,
                    phone: profileData.phone ?? undefined,
                    role: profileData.role ?? "user",
                    createdAt: profileData.created_at ?? "",
                }
                : null;

            const retailer = await getOrCreateRetailerContext({
                supabase,
                userId: u.id,
                userMetadata: userMeta,
            });

            set({
                user: {
                    id: u.id,
                    email: u.email ?? "",
                    name: profile?.name ?? userMeta.name ?? "",
                    company: profile?.company,
                    phone: profile?.phone,
                },
                profile,
                retailer,
            });

            return { error: null, confirmed: true };
        }

        return { error: null, confirmed: false };
    },

    signOut: async () => {
        const supabase = createClient();
        await supabase.auth.signOut();
        set({ user: null, profile: null, retailer: null });
    },
}));
