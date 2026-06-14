"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useAuthStore } from "@/store/authStore";
import { Eye, EyeOff, CheckCircle2, ShieldCheck, Truck, MessageCircle, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import SealEnterpriseLogo from "@/components/shared/SealEnterpriseLogo";

const trustItems = [
    { Icon: ShieldCheck, label: "Compra 100% segura" },
    { Icon: MessageCircle, label: "Suporte via WhatsApp" },
    { Icon: Truck, label: "Entrega para todo o Brasil" },
];

const fieldVariants = {
    hidden: { opacity: 0, y: 14 },
    visible: (i: number) => ({
        opacity: 1,
        y: 0,
        transition: { delay: 0.18 + i * 0.07, duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
    }),
};

export default function RegistroPage() {
    const prefersReduced = useReducedMotion();
    const router = useRouter();
    const signUp = useAuthStore((s) => s.signUp);

    // Empresa
    const [cnpj, setCnpj] = useState("");
    const [razaoSocial, setRazaoSocial] = useState("");
    const [nomeFantasia, setNomeFantasia] = useState("");
    const [inscricaoEstadual, setInscricaoEstadual] = useState("");
    const [inscricaoMunicipal, setInscricaoMunicipal] = useState("");

    // Endereço
    const [cep, setCep] = useState("");
    const [rua, setRua] = useState("");
    const [numero, setNumero] = useState("");
    const [complemento, setComplemento] = useState("");
    const [bairro, setBairro] = useState("");
    const [cidade, setCidade] = useState("");
    const [estadoUf, setEstadoUf] = useState("");

    // Responsável
    const [nomeTitular, setNomeTitular] = useState("");
    const [email, setEmail] = useState("");
    const [telefone, setTelefone] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const onlyDigits = (v: string) => v.replace(/\D/g, "");
    const cepDigits = useMemo(() => onlyDigits(cep).slice(0, 8), [cep]);

    // Auto-preenchimento via ViaCEP (UF/cidade/bairro/rua)
    useEffect(() => {
        if (cepDigits.length !== 8) return;

        const controller = new AbortController();
        const timer = setTimeout(async () => {
            try {
                const res = await fetch(`https://viacep.com.br/ws/${cepDigits}/json/`, {
                    signal: controller.signal,
                });
                if (!res.ok) return;
                const data = (await res.json()) as {
                    erro?: boolean;
                    logradouro?: string;
                    bairro?: string;
                    localidade?: string;
                    uf?: string;
                };
                if (data.erro) return;
                if (data.logradouro) setRua((prev) => (prev ? prev : data.logradouro ?? ""));
                if (data.bairro) setBairro((prev) => (prev ? prev : data.bairro ?? ""));
                if (data.localidade) setCidade((prev) => (prev ? prev : data.localidade ?? ""));
                if (data.uf) setEstadoUf((data.uf ?? "").toUpperCase());
            } catch {
                // ignora falha de rede
            }
        }, 350);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [cepDigits]);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError(null);

        if (password.length < 6) { setError("A senha deve ter pelo menos 6 caracteres."); return; }

        const cnpjDigits = onlyDigits(cnpj);
        if (cnpjDigits.length !== 14) { setError("CNPJ inválido. Verifique e tente novamente."); return; }

        if (cepDigits.length !== 8) { setError("CEP inválido. Informe 8 dígitos."); return; }

        const uf = (estadoUf || "").trim().toUpperCase();
        if (uf.length !== 2) { setError("UF inválida. Informe o estado (ex: RS)."); return; }

        const phoneDigits = onlyDigits(telefone);
        if (phoneDigits.length < 10) { setError("Telefone/WhatsApp inválido."); return; }

        setLoading(true);
        const { error: err, confirmed } = await signUp({
            email,
            password,
            lojista: {
                cnpj: cnpjDigits,
                razao_social: razaoSocial.trim(),
                nome_fantasia: nomeFantasia.trim(),
                inscricao_estadual: inscricaoEstadual.trim(),
                inscricao_municipal: inscricaoMunicipal.trim() || null,
                cep: cepDigits,
                rua: rua.trim(),
                numero: numero.trim(),
                complemento: complemento.trim() || null,
                bairro: bairro.trim(),
                cidade: cidade.trim(),
                estado_uf: uf,
                nome_titular: nomeTitular.trim(),
                email: email.trim(),
                telefone: phoneDigits,
            },
        });
        setLoading(false);
        if (err) { setError(err); return; }
        if (confirmed) { router.replace("/dashboard"); return; }
        setSuccess(true);
    }

    /* ── Success screen ── */
    if (success) {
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
                        <CheckCircle2 className="w-8 h-8 text-brand-primary" />
                    </div>
                    <div>
                        <h2 className="text-xl font-black text-brand-text-main">Conta criada!</h2>
                        <p className="text-sm text-brand-text-muted mt-2 max-w-[240px] mx-auto">
                            Enviamos um e-mail de confirmação para{" "}
                            <strong className="text-brand-text-main">{email}</strong>. Confirme para ativar sua conta.
                        </p>
                    </div>
                    <Link
                        href="/login"
                        className="mt-1 w-full flex items-center justify-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-white font-bold py-3.5 rounded-xl text-sm transition-all shadow-lg shadow-brand-primary/25"
                    >
                        Ir para o login
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </motion.div>
            </div>
        );
    }

    /* ── Registration form ── */
    return (
        <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-brand-bg-light px-4 py-12">
            {/* Background orbs */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full bg-brand-primary/8 blur-3xl" />
                <div className="absolute -bottom-40 -left-32 w-[400px] h-[400px] rounded-full bg-brand-primary/5 blur-3xl" />
            </div>

            <div className="relative w-full max-w-lg flex flex-col items-center">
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
                    transition={{ delay: 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                >
                    <div className="mb-7 text-center">
                        <h1 className="text-2xl font-black text-brand-text-main tracking-tight">Criar conta</h1>
                        <p className="text-sm text-brand-text-muted mt-1">Cadastre sua loja para acessar o atacado</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Empresa */}
                        <motion.div
                            custom={0}
                            variants={prefersReduced ? {} : fieldVariants}
                            initial="hidden"
                            animate="visible"
                            className="pt-1"
                        >
                            <h2 className="text-[11px] font-black text-brand-text-main uppercase tracking-[0.14em]">
                                Dados da empresa
                            </h2>
                        </motion.div>

                        <motion.div custom={1} variants={prefersReduced ? {} : fieldVariants} initial="hidden" animate="visible" className="space-y-1.5">
                            <label className="text-[11px] font-bold text-brand-text-muted uppercase tracking-[0.12em]">CNPJ</label>
                            <input
                                required
                                inputMode="numeric"
                                value={cnpj}
                                onChange={(e) => setCnpj(e.target.value)}
                                placeholder="00.000.000/0000-00"
                                className="w-full bg-brand-bg-light border border-slate-200 rounded-xl px-4 py-3.5 text-sm text-brand-text-main placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary/40 transition-all"
                            />
                        </motion.div>

                        <motion.div custom={2} variants={prefersReduced ? {} : fieldVariants} initial="hidden" animate="visible" className="space-y-1.5">
                            <label className="text-[11px] font-bold text-brand-text-muted uppercase tracking-[0.12em]">Razão Social</label>
                            <input
                                required
                                value={razaoSocial}
                                onChange={(e) => setRazaoSocial(e.target.value)}
                                placeholder="Sua Empresa LTDA"
                                className="w-full bg-brand-bg-light border border-slate-200 rounded-xl px-4 py-3.5 text-sm text-brand-text-main placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary/40 transition-all"
                            />
                        </motion.div>

                        <motion.div custom={3} variants={prefersReduced ? {} : fieldVariants} initial="hidden" animate="visible" className="space-y-1.5">
                            <label className="text-[11px] font-bold text-brand-text-muted uppercase tracking-[0.12em]">Nome Fantasia</label>
                            <input
                                required
                                value={nomeFantasia}
                                onChange={(e) => setNomeFantasia(e.target.value)}
                                placeholder="Nome da loja"
                                className="w-full bg-brand-bg-light border border-slate-200 rounded-xl px-4 py-3.5 text-sm text-brand-text-main placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary/40 transition-all"
                            />
                        </motion.div>

                        <motion.div custom={4} variants={prefersReduced ? {} : fieldVariants} initial="hidden" animate="visible" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <label className="text-[11px] font-bold text-brand-text-muted uppercase tracking-[0.12em]">Inscrição Estadual</label>
                                <input
                                    required
                                    value={inscricaoEstadual}
                                    onChange={(e) => setInscricaoEstadual(e.target.value)}
                                    placeholder="IE"
                                    className="w-full bg-brand-bg-light border border-slate-200 rounded-xl px-4 py-3.5 text-sm text-brand-text-main placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary/40 transition-all"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-[11px] font-bold text-brand-text-muted uppercase tracking-[0.12em]">
                                    Inscrição Municipal <span className="text-slate-400 normal-case font-normal ml-1">(opcional)</span>
                                </label>
                                <input
                                    value={inscricaoMunicipal}
                                    onChange={(e) => setInscricaoMunicipal(e.target.value)}
                                    placeholder="IM"
                                    className="w-full bg-brand-bg-light border border-slate-200 rounded-xl px-4 py-3.5 text-sm text-brand-text-main placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary/40 transition-all"
                                />
                            </div>
                        </motion.div>

                        {/* Endereço */}
                        <motion.div
                            custom={5}
                            variants={prefersReduced ? {} : fieldVariants}
                            initial="hidden"
                            animate="visible"
                            className="pt-2"
                        >
                            <h2 className="text-[11px] font-black text-brand-text-main uppercase tracking-[0.14em]">
                                Endereço
                            </h2>
                        </motion.div>

                        <motion.div custom={6} variants={prefersReduced ? {} : fieldVariants} initial="hidden" animate="visible" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <label className="text-[11px] font-bold text-brand-text-muted uppercase tracking-[0.12em]">CEP</label>
                                <input
                                    required
                                    inputMode="numeric"
                                    value={cep}
                                    onChange={(e) => setCep(e.target.value)}
                                    placeholder="00000-000"
                                    className="w-full bg-brand-bg-light border border-slate-200 rounded-xl px-4 py-3.5 text-sm text-brand-text-main placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary/40 transition-all"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-[11px] font-bold text-brand-text-muted uppercase tracking-[0.12em]">UF</label>
                                <input
                                    required
                                    value={estadoUf}
                                    onChange={(e) => setEstadoUf(e.target.value.toUpperCase())}
                                    placeholder="RS"
                                    maxLength={2}
                                    className="w-full bg-brand-bg-light border border-slate-200 rounded-xl px-4 py-3.5 text-sm text-brand-text-main placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary/40 transition-all"
                                />
                            </div>
                        </motion.div>

                        <motion.div custom={7} variants={prefersReduced ? {} : fieldVariants} initial="hidden" animate="visible" className="space-y-1.5">
                            <label className="text-[11px] font-bold text-brand-text-muted uppercase tracking-[0.12em]">Rua</label>
                            <input
                                required
                                value={rua}
                                onChange={(e) => setRua(e.target.value)}
                                placeholder="Rua / Avenida"
                                className="w-full bg-brand-bg-light border border-slate-200 rounded-xl px-4 py-3.5 text-sm text-brand-text-main placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary/40 transition-all"
                            />
                        </motion.div>

                        <motion.div custom={8} variants={prefersReduced ? {} : fieldVariants} initial="hidden" animate="visible" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <label className="text-[11px] font-bold text-brand-text-muted uppercase tracking-[0.12em]">Número</label>
                                <input
                                    required
                                    value={numero}
                                    onChange={(e) => setNumero(e.target.value)}
                                    placeholder="123"
                                    className="w-full bg-brand-bg-light border border-slate-200 rounded-xl px-4 py-3.5 text-sm text-brand-text-main placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary/40 transition-all"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-[11px] font-bold text-brand-text-muted uppercase tracking-[0.12em]">
                                    Complemento <span className="text-slate-400 normal-case font-normal ml-1">(opcional)</span>
                                </label>
                                <input
                                    value={complemento}
                                    onChange={(e) => setComplemento(e.target.value)}
                                    placeholder="Sala, loja, ap."
                                    className="w-full bg-brand-bg-light border border-slate-200 rounded-xl px-4 py-3.5 text-sm text-brand-text-main placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary/40 transition-all"
                                />
                            </div>
                        </motion.div>

                        <motion.div custom={9} variants={prefersReduced ? {} : fieldVariants} initial="hidden" animate="visible" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <label className="text-[11px] font-bold text-brand-text-muted uppercase tracking-[0.12em]">Bairro</label>
                                <input
                                    required
                                    value={bairro}
                                    onChange={(e) => setBairro(e.target.value)}
                                    placeholder="Bairro"
                                    className="w-full bg-brand-bg-light border border-slate-200 rounded-xl px-4 py-3.5 text-sm text-brand-text-main placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary/40 transition-all"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-[11px] font-bold text-brand-text-muted uppercase tracking-[0.12em]">Cidade</label>
                                <input
                                    required
                                    value={cidade}
                                    onChange={(e) => setCidade(e.target.value)}
                                    placeholder="Cidade"
                                    className="w-full bg-brand-bg-light border border-slate-200 rounded-xl px-4 py-3.5 text-sm text-brand-text-main placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary/40 transition-all"
                                />
                            </div>
                        </motion.div>

                        {/* Responsável + Login */}
                        <motion.div
                            custom={10}
                            variants={prefersReduced ? {} : fieldVariants}
                            initial="hidden"
                            animate="visible"
                            className="pt-2"
                        >
                            <h2 className="text-[11px] font-black text-brand-text-main uppercase tracking-[0.14em]">
                                Responsável e acesso
                            </h2>
                        </motion.div>

                        <motion.div custom={11} variants={prefersReduced ? {} : fieldVariants} initial="hidden" animate="visible" className="space-y-1.5">
                            <label className="text-[11px] font-bold text-brand-text-muted uppercase tracking-[0.12em]">Nome do titular</label>
                            <input
                                required
                                value={nomeTitular}
                                onChange={(e) => setNomeTitular(e.target.value)}
                                placeholder="Nome completo"
                                className="w-full bg-brand-bg-light border border-slate-200 rounded-xl px-4 py-3.5 text-sm text-brand-text-main placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary/40 transition-all"
                            />
                        </motion.div>

                        <motion.div custom={12} variants={prefersReduced ? {} : fieldVariants} initial="hidden" animate="visible" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <label className="text-[11px] font-bold text-brand-text-muted uppercase tracking-[0.12em]">E-mail</label>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="seu@email.com.br"
                                    className="w-full bg-brand-bg-light border border-slate-200 rounded-xl px-4 py-3.5 text-sm text-brand-text-main placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary/40 transition-all"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-[11px] font-bold text-brand-text-muted uppercase tracking-[0.12em]">Telefone/WhatsApp</label>
                                <input
                                    required
                                    inputMode="tel"
                                    value={telefone}
                                    onChange={(e) => setTelefone(e.target.value)}
                                    placeholder="(11) 99999-9999"
                                    className="w-full bg-brand-bg-light border border-slate-200 rounded-xl px-4 py-3.5 text-sm text-brand-text-main placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary/40 transition-all"
                                />
                            </div>
                        </motion.div>

                        {/* Password */}
                        <motion.div
                            custom={13}
                            variants={prefersReduced ? {} : fieldVariants}
                            initial="hidden"
                            animate="visible"
                            className="space-y-1.5"
                        >
                            <label className="text-[11px] font-bold text-brand-text-muted uppercase tracking-[0.12em]">
                                Senha
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Mín. 6 caracteres"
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
                        </motion.div>

                        <AnimatePresence>
                            {error && (
                                <motion.p
                                    key="registro-error"
                                    initial={{ opacity: 0, y: -6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -6 }}
                                    className="text-xs text-red-500 font-medium bg-red-50 border border-red-100 rounded-xl px-4 py-2.5"
                                >
                                    {error}
                                </motion.p>
                            )}
                        </AnimatePresence>

                        <motion.button
                            type="submit"
                            disabled={loading}
                            custom={14}
                            variants={prefersReduced ? {} : fieldVariants}
                            initial="hidden"
                            animate="visible"
                            className={cn(
                                "group w-full bg-brand-primary text-white font-bold py-3.5 rounded-xl text-sm transition-all active:scale-[0.98] flex items-center justify-center gap-2 shadow-lg shadow-brand-primary/25 mt-1",
                                loading ? "opacity-60 cursor-not-allowed" : "hover:bg-brand-primary-hover hover:shadow-xl hover:shadow-brand-primary/30 hover:-translate-y-0.5"
                            )}
                        >
                            {loading ? (
                                <>
                                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                                    Criando conta...
                                </>
                            ) : (
                                <>
                                    Criar conta
                                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                                </>
                            )}
                        </motion.button>
                    </form>

                    <p className="text-center text-sm text-brand-text-muted mt-7">
                        Já tem conta?{" "}
                        <Link href="/login" className="text-brand-primary font-bold hover:underline">
                            Entrar
                        </Link>
                    </p>
                </motion.div>

                {/* Trust items */}
                <motion.div
                    className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 mt-8"
                    initial={prefersReduced ? {} : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6, duration: 0.6 }}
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
