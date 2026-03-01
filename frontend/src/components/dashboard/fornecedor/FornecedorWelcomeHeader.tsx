"use client";

import Link from "next/link";
import { Plus, Zap } from "lucide-react";
import { useAuthStore } from "@/store/authStore";

export default function FornecedorWelcomeHeader() {
    const user = useAuthStore((s) => s.user);
    const firstName = user?.name?.split(" ")[0] ?? "Olá";
    const hour = new Date().getHours();
    const greeting = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";

    return (
        <div className="px-5 pt-2 pb-4 md:px-6 md:pt-6 md:pb-5">
            <p className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider">
                {greeting}, {firstName}!
            </p>
            <h2 className="text-lg font-bold text-slate-800 dark:text-white leading-tight mt-0.5">
                Como estão suas vendas hoje?
            </h2>

            {/* Ações rápidas */}
            <div className="mt-4 flex gap-3">
                <Link
                    href="/meus-produtos/novo"
                    className="flex-1 bg-brand-primary text-white font-bold py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-brand-primary/20 active:scale-[0.98] transition-transform text-sm"
                >
                    <Plus className="w-4 h-4" strokeWidth={3} />
                    Cadastrar Produto
                </Link>
                <Link
                    href="/rivais"
                    className="flex items-center justify-center gap-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold py-3.5 px-4 rounded-2xl active:scale-[0.98] transition-transform text-sm"
                >
                    <Zap className="w-4 h-4 text-brand-primary" strokeWidth={2.5} />
                    Ver Rivais
                </Link>
            </div>
        </div>
    );
}
