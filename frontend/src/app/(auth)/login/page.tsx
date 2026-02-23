"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/authStore";
import { Eye, EyeOff, Shield } from "lucide-react";
import { cn } from "@/lib/utils";

export default function LoginPage() {
    const router = useRouter();
    const signIn = useAuthStore((s) => s.signIn);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError(null);
        setLoading(true);
        const { error: err } = await signIn(email, password);
        setLoading(false);
        if (err) {
            setError("E-mail ou senha inválidos.");
            return;
        }
        router.replace("/dashboard");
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
                    Bem-vindo de volta
                </h1>
                <p className="text-sm text-slate-500 mb-8">
                    Entre na sua conta para continuar
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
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
                            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/40 transition-all"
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
                                placeholder="••••••••"
                                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/40 transition-all pr-12"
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
                        {loading ? "Entrando..." : "Entrar"}
                    </button>
                </form>

                <p className="text-center text-sm text-slate-500 mt-8">
                    Não tem conta?{" "}
                    <Link href="/registro" className="text-brand-primary font-semibold hover:underline">
                        Criar conta
                    </Link>
                </p>
            </div>
        </div>
    );
}
