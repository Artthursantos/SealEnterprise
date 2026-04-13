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
    }) => Promise<{ error: string | null; confirmed: boolean }>;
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
                role: profileData.role ?? "user",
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
                role: profileData.role ?? "user",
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
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: { name, company: company ?? null },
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

            return { error: null, confirmed: true };
        }

        return { error: null, confirmed: false };
    },

    signOut: async () => {
        const supabase = createClient();
        await supabase.auth.signOut();
        set({ user: null, profile: null });
    },
}));
