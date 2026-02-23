export type UserRole = "comprador" | "fornecedor";

export interface User {
    id: string;
    name: string;
    email: string;
    company?: string;
    role: UserRole;
    /** ID do plano ativo (ex: "plan-profissional") */
    planId: string;
    /** Label legível do plano para exibição */
    planName: string;
    memberSince: string;
    avatarUrl?: string;
}
