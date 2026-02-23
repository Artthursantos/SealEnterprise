export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export type Database = {
    public: {
        Tables: {
            profiles: {
                Row: {
                    company: string | null
                    created_at: string
                    id: string
                    name: string
                    plan_id: string
                    plan_name: string
                    role: Database["public"]["Enums"]["user_role"]
                    updated_at: string
                }
                Insert: {
                    company?: string | null
                    created_at?: string
                    id: string
                    name: string
                    plan_id?: string
                    plan_name?: string
                    role?: Database["public"]["Enums"]["user_role"]
                    updated_at?: string
                }
                Update: {
                    company?: string | null
                    created_at?: string
                    id?: string
                    name?: string
                    plan_id?: string
                    plan_name?: string
                    role?: Database["public"]["Enums"]["user_role"]
                    updated_at?: string
                }
                Relationships: []
            }
        }
        Views: {
            [_ in never]: never
        }
        Functions: {
            [_ in never]: never
        }
        Enums: {
            user_role: "comprador" | "fornecedor"
        }
        CompositeTypes: {
            [_ in never]: never
        }
    }
}
