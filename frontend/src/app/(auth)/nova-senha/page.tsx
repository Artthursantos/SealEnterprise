"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Eye, EyeOff, ArrowRight, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import SealEnterpriseLogo from "@/components/shared/SealEnterpriseLogo";

const MIN_LEN = 6;

export default function NovaSenhaPage() {
    const prefersReduced = useReducedMotion();
    const router = useRouter();

    const [checking, setChecking] = useState(true);
    const [validLink, setValidLink] = useState(false);

    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Só é possível trocar a senha se o link de recuperação criou uma sessão.
    useEffect(() => {
        const supabase = createClient();
        supabase.auth.getSession().then(({ data: { session } }) => {
            setValidLink(!!session);
            setChecking(false);
        });
    }, []);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError(null);

        if (password.length < MIN_LEN) {
            setError(`A senha precisa ter pelo menos ${MIN_LEN} caracteres.`);
            return;
        }
        if (password !== confirm) {
            setError("As senhas não coincidem.");
            return;
        }

        setLoading(true);
        const supabase = createClient();
        const { error: err } = await supabase.auth.updateUser({ password });
        setLoading(false);

        if (err) {
            setError("Não foi possível atualizar a senha. O link pode ter expirado.");
            return;
        }
        router.replace("/dashboard");
    }

    /* ── Verificando o link ── */
    if (checking) {
        return (
            <div className="relative min-h-screen flex items-center justify-center bg-brand-bg-light px-4">
                <span className="w-6 h-6 border-2 border-brand-primary/30 border-t-brand-primary rounded-full animate-spin" />
            </div>
        );
    }

    /* ── Link inválido/expirado ── */
    if (!validLink) {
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
                    <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                        <ShieldAlert className="w-8 h-8 text-amber-500" />
                    </div>
                    <div>
                        <h2 className="text-xl font-black text-brand-text-main">Link inválido ou expirado</h2>
                        <p className="text-sm text-brand-text-muted mt-2 max-w-[260px] mx-auto">
                            Este link de redefinição não é mais válido. Solicite um novo para
                            continuar.
                        </p>
                    </div>
                    <Link
                        href="/recuperar-senha"
                        className="mt-1 w-full flex items-center justify-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-white font-bold py-3.5 rounded-xl text-sm transition-all shadow-lg shadow-brand-primary/25"
                    >
                        Solicitar novo link
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </motion.div>
            </div>
        );
    }

    /* ── Formulário de nova senha ── */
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
                            Defina uma nova senha
                        </h1>
                        <p className="text-sm text-brand-text-muted mt-1">
                            Escolha uma senha forte para sua conta.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-bold text-brand-text-muted uppercase tracking-[0.12em]">
                                Nova senha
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

                        <div className="space-y-1.5">
                            <label className="text-[11px] font-bold text-brand-text-muted uppercase tracking-[0.12em]">
                                Confirmar nova senha
                            </label>
                            <input
                                type={showPassword ? "text" : "password"}
                                required
                                value={confirm}
                                onChange={(e) => setConfirm(e.target.value)}
                                placeholder="••••••••"
                                className="w-full bg-brand-bg-light border border-slate-200 rounded-xl px-4 py-3.5 text-sm text-brand-text-main placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary/40 transition-all"
                            />
                        </div>

                        <AnimatePresence>
                            {error && (
                                <motion.p
                                    key="newpass-error"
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
                                    Salvando...
                                </>
                            ) : (
                                <>
                                    Salvar nova senha
                                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                                </>
                            )}
                        </button>
                    </form>
                </motion.div>
            </div>
        </div>
    );
}
