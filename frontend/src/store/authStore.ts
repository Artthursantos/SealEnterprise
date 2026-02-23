"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { User } from "@/types/user";
import { mockUser } from "@/data/mock/user";

interface AuthState {
    /** Usuário autenticado. null = não logado. */
    user: User | null;
    setUser: (user: User) => void;
    clearUser: () => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            // Inicia com o mock até o backend de auth estar pronto.
            // TODO: substituir pela sessão real (JWT / Supabase Auth).
            user: mockUser,

            setUser: (user) => set({ user }),
            clearUser: () => set({ user: null }),
        }),
        { name: "seal-enterprise-auth" }
    )
);
