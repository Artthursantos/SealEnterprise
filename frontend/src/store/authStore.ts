"use client";

import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import { User } from "@/types/user";

interface AuthState {
    user: User | null;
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

export const useAuthStore = create<AuthState>()((set) => ({
    user: null,
    loading: true,

    setUser: (user) => set({ user }),

    loadSession: async () => {
        const supabase = createClient();
        const { data: { user: sbUser } } = await supabase.auth.getUser();

        if (!sbUser) {
            set({ user: null, loading: false });
            return;
        }

        const { data: profile } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", sbUser.id)
            .single();

        set({
            loading: false,
            user: profile
                ? {
                    id: sbUser.id,
                    name: profile.name,
                    email: sbUser.email ?? "",
                    company: profile.company ?? undefined,
                    role: profile.role,
                    planId: profile.plan_id,
                    planName: profile.plan_name,
                    memberSince: new Date(profile.created_at).toLocaleDateString("pt-BR", {
                        month: "short",
                        year: "numeric",
                    }),
                }
                : null,
        });
    },

    signIn: async (email, password) => {
        const supabase = createClient();
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
            if (error.message.toLowerCase().includes("email not confirmed")) {
                return { error: "Confirme seu e-mail antes de entrar. Verifique sua caixa de entrada." };
            }
            return { error: "E-mail ou senha inválidos." };
        }

        const { data: { user: sbUser } } = await supabase.auth.getUser();
        if (sbUser) {
            const { data: profile } = await supabase
                .from("profiles")
                .select("*")
                .eq("id", sbUser.id)
                .single();

            if (profile) {
                set({
                    user: {
                        id: sbUser.id,
                        name: profile.name,
                        email: sbUser.email ?? "",
                        company: profile.company ?? undefined,
                        role: profile.role,
                        planId: profile.plan_id,
                        planName: profile.plan_name,
                        memberSince: new Date(profile.created_at).toLocaleDateString("pt-BR", {
                            month: "short",
                            year: "numeric",
                        }),
                    },
                });
            }
        }
        return { error: null };
    },

    signUp: async ({ email, password, name, role, company }) => {
        const supabase = createClient();
        const { error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: { name, role, company },
            },
        });
        if (error) return { error: error.message };
        return { error: null };
    },

    signOut: async () => {
        const supabase = createClient();
        await supabase.auth.signOut();
        set({ user: null });
    },
}));
