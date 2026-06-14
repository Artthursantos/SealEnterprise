export type StatusAprovacao = "pendente" | "aprovado" | "reprovado";

export interface Lojista {
    id: string;

    cnpj: string;
    razao_social: string;
    nome_fantasia: string;
    inscricao_estadual: string;
    inscricao_municipal?: string | null;

    cep: string;
    rua: string;
    numero: string;
    complemento?: string | null;
    bairro: string;
    cidade: string;
    estado_uf: string; // UF (ex: "RS")

    nome_titular: string;
    email: string;
    telefone: string;

    status_aprovacao: StatusAprovacao;
    created_at: string;
    updated_at: string;
}
