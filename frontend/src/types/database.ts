export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export type Database = {
    __InternalSupabase: {
        PostgrestVersion: "14.1"
    }
    public: {
        Tables: {
            cart_items: {
                Row: {
                    created_at: string | null
                    id: string
                    product_id: string
                    profile_id: string
                    quantity: number
                }
                Insert: {
                    created_at?: string | null
                    id?: string
                    product_id: string
                    profile_id: string
                    quantity?: number
                }
                Update: {
                    created_at?: string | null
                    id?: string
                    product_id?: string
                    profile_id?: string
                    quantity?: number
                }
                Relationships: [
                    {
                        foreignKeyName: "cart_items_product_id_fkey"
                        columns: ["product_id"]
                        isOneToOne: false
                        referencedRelation: "products"
                        referencedColumns: ["id"]
                    },
                    {
                        foreignKeyName: "cart_items_profile_id_fkey"
                        columns: ["profile_id"]
                        isOneToOne: false
                        referencedRelation: "profiles"
                        referencedColumns: ["id"]
                    },
                ]
            }
            order_items: {
                Row: {
                    created_at: string | null
                    id: string
                    order_id: string
                    product_id: string
                    quantity: number
                    unit_price: number
                }
                Insert: {
                    created_at?: string | null
                    id?: string
                    order_id: string
                    product_id: string
                    quantity: number
                    unit_price: number
                }
                Update: {
                    created_at?: string | null
                    id?: string
                    order_id?: string
                    product_id?: string
                    quantity?: number
                    unit_price?: number
                }
                Relationships: [
                    {
                        foreignKeyName: "order_items_order_id_fkey"
                        columns: ["order_id"]
                        isOneToOne: false
                        referencedRelation: "orders"
                        referencedColumns: ["id"]
                    },
                    {
                        foreignKeyName: "order_items_product_id_fkey"
                        columns: ["product_id"]
                        isOneToOne: false
                        referencedRelation: "products"
                        referencedColumns: ["id"]
                    },
                ]
            }
            orders: {
                Row: {
                    created_at: string | null
                    id: string
                    notes: string | null
                    profile_id: string
                    status: string
                    total_price: number
                    updated_at: string | null
                }
                Insert: {
                    created_at?: string | null
                    id?: string
                    notes?: string | null
                    profile_id: string
                    status?: string
                    total_price: number
                    updated_at?: string | null
                }
                Update: {
                    created_at?: string | null
                    id?: string
                    notes?: string | null
                    profile_id?: string
                    status?: string
                    total_price?: number
                    updated_at?: string | null
                }
                Relationships: [
                    {
                        foreignKeyName: "orders_profile_id_fkey"
                        columns: ["profile_id"]
                        isOneToOne: false
                        referencedRelation: "profiles"
                        referencedColumns: ["id"]
                    },
                ]
            }
            products: {
                Row: {
                    brand: string
                    category: string
                    codigo: string | null
                    color: string | null
                    condition: string
                    created_at: string | null
                    fornecedor: string | null
                    fornecedor_id: string | null
                    id: string
                    image_url: string | null
                    is_active: boolean
                    model: string
                    name: string
                    previous_price: number | null
                    price: number
                    sku: string
                    specs: Json | null
                    stock: number
                    storage: string | null
                    updated_at: string | null
                }
                Insert: {
                    brand: string
                    category: string
                    codigo?: string | null
                    color?: string | null
                    condition?: string
                    created_at?: string | null
                    fornecedor?: string | null
                    fornecedor_id?: string | null
                    id?: string
                    image_url?: string | null
                    is_active?: boolean
                    model: string
                    name: string
                    previous_price?: number | null
                    price: number
                    sku: string
                    specs?: Json | null
                    stock?: number
                    storage?: string | null
                    updated_at?: string | null
                }
                Update: {
                    brand?: string
                    category?: string
                    codigo?: string | null
                    color?: string | null
                    condition?: string
                    created_at?: string | null
                    fornecedor?: string | null
                    fornecedor_id?: string | null
                    id?: string
                    image_url?: string | null
                    is_active?: boolean
                    model?: string
                    name?: string
                    previous_price?: number | null
                    price?: number
                    sku?: string
                    specs?: Json | null
                    stock?: number
                    storage?: string | null
                    updated_at?: string | null
                }
                Relationships: [
                    {
                        foreignKeyName: "products_fornecedor_id_fkey"
                        columns: ["fornecedor_id"]
                        isOneToOne: false
                        referencedRelation: "fornecedores"
                        referencedColumns: ["id"]
                    },
                ]
            }
            fornecedores: {
                Row: {
                    id: string
                    nome: string
                    uf: string | null
                    regime: string | null
                    cr_icms_pct: number
                    cr_icms_base_red: number | null
                    cr_pis_pct: number
                    cr_cof_pct: number
                    icms_saida_pct: number
                    icms_saida_base_red: number | null
                    pis_saida_pct: number
                    cof_saida_pct: number
                    markup_padrao: number | null
                    created_at: string | null
                    updated_at: string | null
                }
                Insert: {
                    id?: string
                    nome: string
                    uf?: string | null
                    regime?: string | null
                    cr_icms_pct?: number
                    cr_icms_base_red?: number | null
                    cr_pis_pct?: number
                    cr_cof_pct?: number
                    icms_saida_pct?: number
                    icms_saida_base_red?: number | null
                    pis_saida_pct?: number
                    cof_saida_pct?: number
                    markup_padrao?: number | null
                    created_at?: string | null
                    updated_at?: string | null
                }
                Update: {
                    id?: string
                    nome?: string
                    uf?: string | null
                    regime?: string | null
                    cr_icms_pct?: number
                    cr_icms_base_red?: number | null
                    cr_pis_pct?: number
                    cr_cof_pct?: number
                    icms_saida_pct?: number
                    icms_saida_base_red?: number | null
                    pis_saida_pct?: number
                    cof_saida_pct?: number
                    markup_padrao?: number | null
                    created_at?: string | null
                    updated_at?: string | null
                }
                Relationships: []
            }
            produto_precos_historico: {
                Row: {
                    id: string
                    produto_id: string
                    fornecedor_id: string | null
                    valor_aquisicao: number
                    markup_utilizado: number
                    valor_venda: number
                    cr_icms: number
                    cr_pis: number
                    cr_cof: number
                    icms_saida: number
                    pis_saida: number
                    cof_saida: number
                    lucro_bruto: number
                    irpj: number
                    csll: number
                    resultado_operacional: number
                    margem_pct: number
                    vigente: boolean
                    criado_em: string | null
                }
                Insert: {
                    id?: string
                    produto_id: string
                    fornecedor_id?: string | null
                    valor_aquisicao: number
                    markup_utilizado: number
                    valor_venda: number
                    cr_icms: number
                    cr_pis: number
                    cr_cof: number
                    icms_saida: number
                    pis_saida: number
                    cof_saida: number
                    lucro_bruto: number
                    irpj: number
                    csll: number
                    resultado_operacional: number
                    margem_pct: number
                    vigente?: boolean
                    criado_em?: string | null
                }
                Update: {
                    id?: string
                    produto_id?: string
                    fornecedor_id?: string | null
                    valor_aquisicao?: number
                    markup_utilizado?: number
                    valor_venda?: number
                    cr_icms?: number
                    cr_pis?: number
                    cr_cof?: number
                    icms_saida?: number
                    pis_saida?: number
                    cof_saida?: number
                    lucro_bruto?: number
                    irpj?: number
                    csll?: number
                    resultado_operacional?: number
                    margem_pct?: number
                    vigente?: boolean
                    criado_em?: string | null
                }
                Relationships: [
                    {
                        foreignKeyName: "produto_precos_historico_produto_id_fkey"
                        columns: ["produto_id"]
                        isOneToOne: false
                        referencedRelation: "products"
                        referencedColumns: ["id"]
                    },
                    {
                        foreignKeyName: "produto_precos_historico_fornecedor_id_fkey"
                        columns: ["fornecedor_id"]
                        isOneToOne: false
                        referencedRelation: "fornecedores"
                        referencedColumns: ["id"]
                    },
                ]
            }
            profiles: {
                Row: {
                    company: string | null
                    created_at: string | null
                    id: string
                    name: string
                    phone: string | null
                    role: string
                }
                Insert: {
                    company?: string | null
                    created_at?: string | null
                    id: string
                    name: string
                    phone?: string | null
                    role?: string
                }
                Update: {
                    company?: string | null
                    created_at?: string | null
                    id?: string
                    name?: string
                    phone?: string | null
                    role?: string
                }
                Relationships: []
            }
            lojistas: {
                Row: {
                    id: string
                    cnpj: string
                    razao_social: string
                    nome_fantasia: string
                    inscricao_estadual: string
                    inscricao_municipal: string | null
                    cep: string
                    rua: string
                    numero: string
                    complemento: string | null
                    bairro: string
                    cidade: string
                    estado_uf: string
                    nome_titular: string
                    email: string
                    telefone: string
                    status_aprovacao: string
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id: string
                    cnpj: string
                    razao_social: string
                    nome_fantasia: string
                    inscricao_estadual: string
                    inscricao_municipal?: string | null
                    cep: string
                    rua: string
                    numero: string
                    complemento?: string | null
                    bairro: string
                    cidade: string
                    estado_uf: string
                    nome_titular: string
                    email: string
                    telefone: string
                    status_aprovacao?: string
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    cnpj?: string
                    razao_social?: string
                    nome_fantasia?: string
                    inscricao_estadual?: string
                    inscricao_municipal?: string | null
                    cep?: string
                    rua?: string
                    numero?: string
                    complemento?: string | null
                    bairro?: string
                    cidade?: string
                    estado_uf?: string
                    nome_titular?: string
                    email?: string
                    telefone?: string
                    status_aprovacao?: string
                    created_at?: string
                    updated_at?: string
                }
                Relationships: []
            }
            tabelas_precos: {
                Row: {
                    id: string
                    estado_uf: string
                    produto_id: string
                    preco: number
                    ativo: boolean
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id?: string
                    estado_uf: string
                    produto_id: string
                    preco: number
                    ativo?: boolean
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    id?: string
                    estado_uf?: string
                    produto_id?: string
                    preco?: number
                    ativo?: boolean
                    created_at?: string
                    updated_at?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "tabelas_precos_produto_id_fkey"
                        columns: ["produto_id"]
                        isOneToOne: false
                        referencedRelation: "products"
                        referencedColumns: ["id"]
                    }
                ]
            }
        }
        Views: {
            [_ in never]: never
        }
        Functions: {
            [_ in never]: never
        }
        Enums: {
            [_ in never]: never
        }
        CompositeTypes: {
            [_ in never]: never
        }
    }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
    DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
    TableName extends DefaultSchemaTableNameOrOptions extends {
        schema: keyof DatabaseWithoutInternals
    }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
}
    ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
            Row: infer R
        }
    ? R
    : never
    : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
            Row: infer R
        }
    ? R
    : never
    : never

export type TablesInsert<
    DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
    TableName extends DefaultSchemaTableNameOrOptions extends {
        schema: keyof DatabaseWithoutInternals
    }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
}
    ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
        Insert: infer I
    }
    ? I
    : never
    : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
    }
    ? I
    : never
    : never

export type TablesUpdate<
    DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
    TableName extends DefaultSchemaTableNameOrOptions extends {
        schema: keyof DatabaseWithoutInternals
    }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
}
    ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
        Update: infer U
    }
    ? U
    : never
    : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
    }
    ? U
    : never
    : never

export type Enums<
    DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
    EnumName extends DefaultSchemaEnumNameOrOptions extends {
        schema: keyof DatabaseWithoutInternals
    }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
}
    ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
    : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
    PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
    CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
        schema: keyof DatabaseWithoutInternals
    }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
}
    ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
    : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
    public: {
        Enums: {},
    },
} as const
