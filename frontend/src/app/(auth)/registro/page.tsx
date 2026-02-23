"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/authStore";
import { Eye, EyeOff, Shield, ShoppingBag, Store } from "lucide-react";
import { cn } from "@/lib/utils";

type Role = "comprador" | "fornecedor";

export default function RegistroPage() {
    const signUp = useAuthStore((s) => s.signUp);

    const [name, setName] = useState("");
    const [company, setCompany] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState<Role>("comprador");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError(null);
        if (password.length < 6) {
            setError("A senha deve ter pelo menos 6 caracteres.");
            return;
        }
        setLoading(true);
        const { error: err } = await signUp({ email, password, name, role, company });
        setLoading(false);
        if (err) {
            setError(err);
            return;
        }
        setSuccess(true);
    }

    if (success) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen px-5 text-center gap-4">
                <div className="w-16 h-16 rounded-full bg-brand-primary/10 flex items-center justify-center">
                    <Shield className="w-8 h-8 text-brand-primary" />
                </div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white">Conta criada!</h2>
                <p className="text-sm text-slate-500 max-w-xs">
                    Enviamos um e-mail de confirmação para <strong>{email}</strong>. Confirme para
                    ativar sua conta.
                </p>
                <Link
                    href="/login"
                    className="mt-2 px-6 py-3 rounded-xl bg-brand-primary text-white font-bold text-sm"
                >
                    Ir para o login
                </Link>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-screen px-5 py-12">
            {/* Logo */}
            <div className="flex items-center gap-2 mb-10">
                <div className="w-9 h-9 rounded-xl bg-brand-primary flex items-center justify-center">
                    <Shield className="w-5 h-5 text-white" strokeWidth={2.5} />
                </div>
                <span className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                    Seal<span className="text-brand-primary">Enterprise</span>
                </span>
            </div>

            <div className="w-full max-w-sm">
                <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-1">
                    Criar conta
                </h1>
                <p className="text-sm text-slate-500 mb-6">
                    Escolha o tipo de conta para começar
                </p>

                {/* Role selector */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                    {(["comprador", "fornecedor"] as Role[]).map((r) => {
                        const Icon = r === "comprador" ? ShoppingBag : Store;
                        const label = r === "comprador" ? "Comprador" : "Fornecedor";
                        const desc =
                            r === "comprador"
                                ? "Acesso ao catálogo e pedidos"
                                : "Cadastre produtos e métricas";
                        const active = role === r;
                        return (
                            <button
                                key={r}
                                type="button"
                                onClick={() => setRole(r)}
                                className={cn(
                                    "flex flex-col items-start gap-1.5 p-4 rounded-2xl border-2 text-left transition-all",
                                    active
                                        ? "border-brand-primary bg-brand-primary/5"
                                        : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                                )}
                            >
                                <Icon
                                    className={cn(
                                        "w-5 h-5",
                                        active ? "text-brand-primary" : "text-slate-400"
                                    )}
                                />
                                <p
                                    className={cn(
                                        "text-sm font-bold",
                                        active ? "text-brand-primary" : "text-slate-700 dark:text-slate-200"
                                    )}
                                >
                                    {label}
                                </p>
                                <p className="text-[11px] text-slate-400 leading-tight">{desc}</p>
                            </button>
                        );
                    })}
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                            Nome completo
                        </label>
                        <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="João Silva"
                            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/40 transition-all"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                            Empresa <span className="text-slate-400 normal-case font-normal">(opcional)</span>
                        </label>
                        <input
                            type="text"
                            value={company}
                            onChange={(e) => setCompany(e.target.value)}
                            placeholder="Minha Loja LTDA"
                            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/40 transition-all"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                            E-mail
                        </label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="seu@email.com.br"
                            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/40 transition-all"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                            Senha
                        </label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Mín. 6 caracteres"
                                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/40 transition-all pr-12"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((v) => !v)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                            >
                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <p className="text-xs text-red-500 font-medium bg-red-50 dark:bg-red-950/40 rounded-lg px-3 py-2">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className={cn(
                            "w-full bg-brand-primary text-white font-bold py-4 rounded-xl text-sm transition-all active:scale-[0.98] mt-2",
                            loading ? "opacity-60 cursor-not-allowed" : "hover:bg-brand-primary-hover"
                        )}
                    >
                        {loading ? "Criando conta..." : "Criar conta grátis"}
                    </button>
                </form>

                <p className="text-center text-sm text-slate-500 mt-8">
                    Já tem conta?{" "}
                    <Link href="/login" className="text-brand-primary font-semibold hover:underline">
                        Entrar
                    </Link>
                </p>
            </div>
        </div>
    );
}
