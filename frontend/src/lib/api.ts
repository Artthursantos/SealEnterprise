// api.ts removido na versão B2C — todos os dados vêm diretamente do Supabase.
// Arquivo mantido vazio para evitar erros em imports ainda não migrados.
export {};

export const api = axios.create({
    baseURL: API_URL,
    headers: { 'Content-Type': 'application/json' },
    timeout: 15_000,
});

// Injeta o Bearer token de sessão em todas as requisições
api.interceptors.request.use((config) => {
    // Importação dinâmica para evitar problemas com SSR (o store usa Zustand client-side)
    const token = getAccessToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Expõe função para que o store possa registrar um getter de token
// sem causar import circular entre api.ts e authStore.ts
let _getAccessToken: (() => string | null) | null = null;

export function registerTokenGetter(fn: () => string | null) {
    _getAccessToken = fn;
}

function getAccessToken(): string | null {
    return _getAccessToken?.() ?? null;
}

// ─── Respostas tipadas ────────────────────────────────────────────────────────

export interface ApiSuccess<T> {
    success: true;
    data: T;
}

export interface ApiError {
    success: false;
    error: { code: string; message: string; fields?: Record<string, string> };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

// ─── Auth types ───────────────────────────────────────────────────────────────

export interface Session {
    accessToken: string;
    refreshToken: string;
    expiresAt: number;
}

export interface BackendUser {
    id: string;
    email: string;
    name: string;
    company?: string;
    phone?: string;
    role: string;
    planId?: string;
    planName: string;
    memberSince: string;
}

export interface BackendProfile {
    id: string;
    userId: string;
    name: string;
    company: string | null;
    phone: string | null;
    role: string;
    planId: string | null;
    createdAt: string;
    updatedAt: string;
    plan: { id: string; name: string } | null;
}

export interface AuthData {
    user: BackendUser;
    session: Session | null;
    profile: BackendProfile;
}
