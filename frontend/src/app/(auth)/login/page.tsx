"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useAuthStore } from "@/store/authStore";
import { Eye, EyeOff, ShieldCheck, Truck, MessageCircle, ArrowRight, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import SealEnterpriseLogo from "@/components/shared/SealEnterpriseLogo";

const trustItems = [
    { Icon: ShieldCheck, label: "Compra 100% segura" },
    { Icon: MessageCircle, label: "Suporte via WhatsApp" },
    { Icon: Truck, label: "Entrega para todo o Brasil" },
];

function LoginForm() {
    const prefersReduced = useReducedMotion();
    const router = useRouter();
    const searchParams = useSearchParams();
    const signIn = useAuthStore((s) => s.signIn);

    const confirmado = searchParams.get("confirmado") === "1";
    const erroParam = searchParams.get("erro");

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(erroParam);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError(null);
        setLoading(true);
        const { error: err } = await signIn(email, password);
        setLoading(false);
        if (err) { setError(err); return; }
        const profile = useAuthStore.getState().profile;
        router.replace(profile?.role === "admin" ? "/admin" : "/dashboard");
    }

    return (
        <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-brand-bg-light px-4 py-12">
            {/* Background orbs */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full bg-brand-primary/8 blur-3xl" />
                <div className="absolute -bottom-40 -left-32 w-[400px] h-[400px] rounded-full bg-brand-primary/5 blur-3xl" />
            </div>

            <div className="relative w-full max-w-sm flex flex-col items-center">
                {/* Logo */}
                <motion.div
                    className="mb-8"
                    initial={prefersReduced ? {} : { opacity: 0, y: -16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                    <SealEnterpriseLogo height={26} />
                </motion.div>

                {/* Card */}
                <motion.div
                    className="w-full bg-white/80 backdrop-blur-xl rounded-3xl border border-white shadow-2xl shadow-brand-primary/8 px-6 py-8"
                    initial={prefersReduced ? {} : { opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.12, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                >
                    <div className="mb-7 text-center">
                        <h1 className="text-2xl font-black text-brand-text-main tracking-tight">
                            Bem-vindo de volta
                        </h1>
                        <p className="text-sm text-brand-text-muted mt-1">
                            Entre na sua conta para continuar
                        </p>
                    </div>

                    {confirmado && (
                        <div className="mb-5 flex items-start gap-2 text-xs text-emerald-700 font-medium bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-3">
                            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-500" />
                            E-mail confirmado com sucesso! Faça login para continuar.
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Email */}
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-bold text-brand-text-muted uppercase tracking-[0.12em]">
                                E-mail
                            </label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="seu@email.com.br"
                                className="w-full bg-brand-bg-light border border-slate-200 rounded-xl px-4 py-3.5 text-sm text-brand-text-main placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary/40 transition-all"
                            />
                        </div>

                        {/* Password */}
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-bold text-brand-text-muted uppercase tracking-[0.12em]">
                                Senha
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full bg-brand-bg-light border border-slate-200 rounded-xl px-4 py-3.5 text-sm text-brand-text-main placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary/40 transition-all pr-12"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((v) => !v)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                                >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>

                        <div className="flex justify-end -mt-1">
                            <Link
                                href="/recuperar-senha"
                                className="text-xs font-semibold text-brand-primary hover:underline"
                            >
                                Esqueceu a senha?
                            </Link>
                        </div>

                        <AnimatePresence>
                            {error && (
                                <motion.p
                                    key="login-error"
                                    initial={{ opacity: 0, y: -6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -6 }}
                                    className="text-xs text-red-500 font-medium bg-red-50 border border-red-100 rounded-xl px-4 py-2.5"
                                >
                                    {error}
                                </motion.p>
                            )}
                        </AnimatePresence>

                        <button
                            type="submit"
                            disabled={loading}
                            className={cn(
                                "group w-full bg-brand-primary text-white font-bold h-13 py-3.5 rounded-xl text-sm transition-all active:scale-[0.98] flex items-center justify-center gap-2 shadow-lg shadow-brand-primary/25 mt-1",
                                loading ? "opacity-60 cursor-not-allowed" : "hover:bg-brand-primary-hover hover:shadow-xl hover:shadow-brand-primary/30 hover:-translate-y-0.5"
                            )}
                        >
                            {loading ? (
                                <>
                                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                                    Entrando...
                                </>
                            ) : (
                                <>
                                    Entrar
                                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                                </>
                            )}
                        </button>
                    </form>

                    <p className="text-center text-sm text-brand-text-muted mt-7">
                        Não tem conta?{" "}
                        <Link href="/registro" className="text-brand-primary font-bold hover:underline">
                            Criar conta
                        </Link>
                    </p>
                </motion.div>

                {/* Trust items */}
                <motion.div
                    className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 mt-8"
                    initial={prefersReduced ? {} : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5, duration: 0.6 }}
                >
                    {trustItems.map(({ Icon, label }) => (
                        <div key={label} className="flex items-center gap-1.5 text-brand-text-muted">
                            <Icon className="w-3.5 h-3.5 text-brand-primary" />
                            <span className="text-[11px] font-semibold">{label}</span>
                        </div>
                    ))}
                </motion.div>
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={null}>
            <LoginForm />
        </Suspense>
    );
}
