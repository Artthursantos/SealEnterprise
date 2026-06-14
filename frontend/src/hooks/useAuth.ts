"use client";

import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";

/**
 * Hook de autenticação — envolve o authStore e adiciona redirecionamento.
 * Use este hook nas páginas de login/registro.
 * Para apenas ler o usuário logado, use `useAuthStore` diretamente.
 */
export function useAuth() {
    const router = useRouter();
    const { user, loading, signIn, signUp, signOut } = useAuthStore();

    async function login(email: string, password: string) {
        const result = await signIn(email, password);
        if (!result.error) {
            router.replace("/dashboard");
        }
        return result;
    }

    async function register(params: {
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
    }) {
        const result = await signUp(params);
        return result;
    }

    async function logout() {
        await signOut();
        router.replace("/login");
    }

    return { user, loading, login, register, logout };
}
