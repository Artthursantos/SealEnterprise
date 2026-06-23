"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, MailCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import SealEnterpriseLogo from "@/components/shared/SealEnterpriseLogo";

export default function RecuperarSenhaPage() {
    const prefersReduced = useReducedMotion();

    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [sent, setSent] = useState(false);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError(null);
        setLoading(true);

        const supabase = createClient();
        const redirectTo = `${window.location.origin}/auth/callback?next=/nova-senha`;
        const { error: err } = await supabase.auth.resetPasswordForEmail(
            email.trim(),
            { redirectTo }
        );

        setLoading(false);
        if (err) {
            setError("Não foi possível enviar o e-mail. Tente novamente em instantes.");
            return;
        }
        // Sempre mostra sucesso (não revela se o e-mail existe ou não).
        setSent(true);
    }

    /* ── Tela de sucesso ── */
    if (sent) {
        return (
            <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-brand-bg-light px-4">
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full bg-brand-primary/8 blur-3xl" />
                    <div className="absolute -bottom-40 -left-32 w-[400px] h-[400px] rounded-full bg-brand-primary/5 blur-3xl" />
                </div>
                <motion.div
                    initial={prefersReduced ? {} : { opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="relative w-full max-w-sm bg-white/80 backdrop-blur-xl rounded-3xl border border-white shadow-2xl shadow-brand-primary/8 px-8 py-12 flex flex-col items-center text-center gap-4"
                >
                    <div className="w-16 h-16 rounded-2xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center">
                        <MailCheck className="w-8 h-8 text-brand-primary" />
                    </div>
                    <div>
                        <h2 className="text-xl font-black text-brand-text-main">Verifique seu e-mail</h2>
                        <p className="text-sm text-brand-text-muted mt-2 max-w-[260px] mx-auto">
                            Se existir uma conta com{" "}
                            <strong className="text-brand-text-main">{email}</strong>, enviamos um
                            link para você redefinir sua senha. Confira também o spam.
                        </p>
                    </div>
                    <Link
                        href="/login"
                        className="mt-1 w-full flex items-center justify-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-white font-bold py-3.5 rounded-xl text-sm transition-all shadow-lg shadow-brand-primary/25"
                    >
                        Voltar para o login
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </motion.div>
            </div>
        );
    }

    /* ── Formulário ── */
    return (
        <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-brand-bg-light px-4 py-12">
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full bg-brand-primary/8 blur-3xl" />
                <div className="absolute -bottom-40 -left-32 w-[400px] h-[400px] rounded-full bg-brand-primary/5 blur-3xl" />
            </div>

            <div className="relative w-full max-w-sm flex flex-col items-center">
                <motion.div
                    className="mb-8"
                    initial={prefersReduced ? {} : { opacity: 0, y: -16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                    <SealEnterpriseLogo height={26} />
                </motion.div>

                <motion.div
                    className="w-full bg-white/80 backdrop-blur-xl rounded-3xl border border-white shadow-2xl shadow-brand-primary/8 px-6 py-8"
                    initial={prefersReduced ? {} : { opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.12, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                >
                    <div className="mb-7 text-center">
                        <h1 className="text-2xl font-black text-brand-text-main tracking-tight">
                            Esqueceu a senha?
                        </h1>
                        <p className="text-sm text-brand-text-muted mt-1">
                            Informe seu e-mail e enviaremos um link para redefinir.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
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

                        <AnimatePresence>
                            {error && (
                                <motion.p
                                    key="recover-error"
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
                                "group w-full bg-brand-primary text-white font-bold py-3.5 rounded-xl text-sm transition-all active:scale-[0.98] flex items-center justify-center gap-2 shadow-lg shadow-brand-primary/25 mt-1",
                                loading ? "opacity-60 cursor-not-allowed" : "hover:bg-brand-primary-hover hover:shadow-xl hover:shadow-brand-primary/30 hover:-translate-y-0.5"
                            )}
                        >
                            {loading ? (
                                <>
                                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                                    Enviando...
                                </>
                            ) : (
                                <>
                                    Enviar link
                                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                                </>
                            )}
                        </button>
                    </form>

                    <Link
                        href="/login"
                        className="mt-7 flex items-center justify-center gap-1.5 text-sm text-brand-text-muted hover:text-brand-text-main transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Voltar para o login
                    </Link>
                </motion.div>
            </div>
        </div>
    );
}
