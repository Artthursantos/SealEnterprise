"use client";

import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import type { UserProfile } from "@/types/user";

export interface AppUser {
    id: string;
    email: string;
    name: string;
    company?: string;
    phone?: string;
}

interface AuthState {
    user: AppUser | null;
    profile: UserProfile | null;
    loading: boolean;
    setUser: (user: AppUser | null) => void;
    signIn: (email: string, password: string) => Promise<{ error: string | null }>;
    signUp: (params: {
        email: string;
        password: string;
        name: string;
        company?: string;
    }) => Promise<{ error: string | null }>;
    signOut: () => Promise<void>;
    loadSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()((set) => ({
    user: null,
    profile: null,
    loading: true,

    setUser: (user) => set({ user }),

    loadSession: async () => {
        const supabase = createClient();
        const { data: { session } } = await supabase.auth.getSession();

        if (!session) {
            set({ user: null, profile: null, loading: false });
            return;
        }

        const u = session.user;

        // Busca perfil do Supabase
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
                createdAt: profileData.created_at ?? "",
            }
            : null;

        set({
            loading: false,
            user: {
                id: u.id,
                email: u.email ?? "",
                name: profile?.name ?? u.user_metadata?.name ?? "",
                company: profile?.company,
                phone: profile?.phone,
            },
            profile,
        });
    },

    signIn: async (email, password) => {
        const supabase = createClient();
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });

        if (error || !data.session) {
            return { error: "E-mail ou senha inválidos." };
        }

        const u = data.user;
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
                createdAt: profileData.created_at ?? "",
            }
            : null;

        set({
            user: {
                id: u.id,
                email: u.email ?? "",
                name: profile?.name ?? u.user_metadata?.name ?? "",
                company: profile?.company,
                phone: profile?.phone,
            },
            profile,
        });

        return { error: null };
    },

    signUp: async ({ email, password, name, company }) => {
        const supabase = createClient();
        const { error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: { name, company: company ?? null },
            },
        });

        if (error) {
            if (error.message.includes("already registered"))
                return { error: "E-mail já cadastrado." };
            return { error: error.message };
        }

        return { error: null };
    },

    signOut: async () => {
        const supabase = createClient();
        await supabase.auth.signOut();
        set({ user: null, profile: null });
    },
}));

interface AuthState {
    user: User | null;
    accessToken: string | null;
    loading: boolean;
    setUser: (user: User | null) => void;
    signIn: (email: string, password: string) => Promise<{ error: string | null }>;
    signUp: (params: {
        email: string;
        password: string;
        name: string;
        role: "comprador" | "fornecedor";
        company?: string;
    }) => Promise<{ error: string | null }>;
    signOut: () => Promise<void>;
    loadSession: () => Promise<void>;
}

// Registra o getter de token para o interceptor do Axios
// Executado uma única vez quando o módulo é carregado
registerTokenGetter(() => useAuthStore.getState().accessToken);

function buildUserFromData(data: AuthData): User {
    return {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        company: data.user.company,
        role: data.user.role as "comprador" | "fornecedor",
        planId: data.user.planId ?? "",
        planName: data.user.planName,
        memberSince: data.user.memberSince,
    };
}

export const useAuthStore = create<AuthState>()((set, get) => ({
    user: null,
    accessToken: null,
    loading: true,

    setUser: (user) => set({ user }),

    /** Verifica sessão ao carregar a página (usa Supabase para renovar token) */
    loadSession: async () => {
        const supabase = createClient();
        const { data: { session } } = await supabase.auth.getSession();

        if (!session) {
            set({ user: null, accessToken: null, loading: false });
            return;
        }

        // Armazena token válido (já renovado pelo Supabase client automaticamente)
        const token = session.access_token;

        // Busca perfil completo via backend
        try {
            const { data } = await api.get("/auth/me", {
                headers: { Authorization: `Bearer ${token}` },
            });
            const profile = data.data as AuthData["profile"];
            set({
                loading: false,
                accessToken: token,
                user: {
                    id: session.user.id,
                    email: session.user.email ?? "",
                    name: profile.name,
                    company: profile.company ?? undefined,
                    role: (profile.role as "comprador" | "fornecedor"),
                    planId: profile.planId ?? "",
                    planName: profile.plan?.name ?? "Básico",
                    memberSince: new Date(profile.createdAt).toLocaleDateString("pt-BR", {
                        month: "short",
                        year: "numeric",
                    }),
                },
            });
        } catch {
            // Sessão válida mas perfil não carregado — mantém sessão básica
            set({ accessToken: token, loading: false });
        }
    },

    /** Login via backend API → retorna token + perfil */
    signIn: async (email, password) => {
        try {
            const { data } = await api.post<{ success: boolean; data: AuthData }>("/auth/login", {
                email,
                password,
            });

            if (!data.success || !data.data.session) {
                return { error: "Credenciais inválidas." };
            }

            const { user: backendUser, session, profile } = data.data;

            // Sincroniza sessão com o cliente Supabase (garante refresh automático)
            const supabase = createClient();
            await supabase.auth.setSession({
                access_token: session.accessToken,
                refresh_token: session.refreshToken,
            });

            set({
                accessToken: session.accessToken,
                user: buildUserFromData({ user: backendUser, session, profile }),
            });

            return { error: null };
        } catch (err) {
            if (axios.isAxiosError(err) && err.response?.status === 401) {
                return { error: "E-mail ou senha inválidos." };
            }
            return { error: "Falha ao conectar com o servidor." };
        }
    },

    /** Registro via backend API */
    signUp: async ({ email, password, name, role, company }) => {
        try {
            const { data } = await api.post<{ success: boolean; data: AuthData }>("/auth/register", {
                name,
                email,
                password,
                role,
                company,
            });

            if (!data.success) return { error: "Erro ao criar conta." };

            // Se já retornou sessão, salva direto (sem precisar confirmar e-mail)
            if (data.data.session) {
                const { user: backendUser, session, profile } = data.data;
                const supabase = createClient();
                await supabase.auth.setSession({
                    access_token: session.accessToken,
                    refresh_token: session.refreshToken,
                });
                set({
                    accessToken: session.accessToken,
                    user: buildUserFromData({ user: backendUser, session, profile }),
                });
            }

            return { error: null };
        } catch (err) {
            if (axios.isAxiosError(err)) {
                const msg = err.response?.data?.error?.message;
                if (err.response?.status === 409) return { error: "E-mail já cadastrado." };
                if (msg) return { error: msg };
            }
            return { error: "Falha ao criar conta." };
        }
    },

    /** Logout — encerra sessão no backend e no Supabase client */
    signOut: async () => {
        const { accessToken } = get();
        try {
            if (accessToken) await api.post("/auth/logout");
        } catch { /* ignora erro de rede no logout */ }
        const supabase = createClient();
        await supabase.auth.signOut();
        set({ user: null, accessToken: null });
    },
}));
