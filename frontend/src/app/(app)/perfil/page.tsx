"use client";

import { cn } from "@/lib/utils";
import {
    Bell,
    ChevronRight,
    HelpCircle,
    Info,
    Lock,
    LogOut,
    Shield,
    Star,
} from "lucide-react";

const USER = {
    name: "Erick Santos",
    email: "erick@minhaloja.com.br",
    company: "Minha Loja LTDA",
    plan: "Profissional",
    memberSince: "Jan 2024",
};

function Avatar({ name }: { name: string }) {
    return (
        <div className="size-20 rounded-full p-0.5 bg-gradient-to-tr from-brand-primary to-emerald-400">
            <div className="w-full h-full rounded-full bg-brand-bg-dark flex items-center justify-center">
                <span className="text-white font-black text-2xl">
                    {name.charAt(0).toUpperCase()}
                </span>
            </div>
        </div>
    );
}

interface SettingsRowProps {
    Icon: React.ComponentType<{ className?: string }>;
    label: string;
    description?: string;
    danger?: boolean;
    onClick?: () => void;
}

function SettingsRow({ Icon, label, description, danger = false, onClick }: SettingsRowProps) {
    return (
        <button
            onClick={onClick}
            className={cn(
                "w-full flex items-center gap-3 px-4 py-3.5 transition-colors active:bg-slate-50 dark:active:bg-slate-800",
                danger ? "text-red-500" : "text-slate-800 dark:text-white"
            )}
        >
            <div
                className={cn(
                    "w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0",
                    danger
                        ? "bg-red-50 dark:bg-red-950"
                        : "bg-slate-100 dark:bg-slate-800"
                )}
            >
                <Icon
                    className={cn(
                        "w-4 h-4",
                        danger ? "text-red-500" : "text-slate-500 dark:text-slate-400"
                    )}
                />
            </div>
            <div className="flex-1 text-left">
                <p
                    className={cn(
                        "text-sm font-semibold",
                        danger ? "text-red-500" : "text-slate-800 dark:text-white"
                    )}
                >
                    {label}
                </p>
                {description && (
                    <p className="text-xs text-slate-400 mt-0.5">{description}</p>
                )}
            </div>
            {!danger && <ChevronRight className="w-4 h-4 text-slate-300 flex-shrink-0" />}
        </button>
    );
}

export default function PerfilPage() {
    return (
        <div className="min-h-screen bg-brand-bg-light dark:bg-slate-950 pb-28">
            {/* Hero do perfil */}
            <div className="bg-white dark:bg-slate-900 px-5 pt-8 pb-6 flex flex-col items-center text-center gap-3 shadow-card">
                <Avatar name={USER.name} />
                <div>
                    <h1 className="text-xl font-black text-slate-900 dark:text-white leading-tight">
                        {USER.name}
                    </h1>
                    <p className="text-sm text-slate-500 mt-0.5">{USER.email}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{USER.company}</p>
                </div>

                {/* Plan badge */}
                <div className="flex items-center gap-1.5 bg-gradient-to-r from-brand-primary/10 to-emerald-400/10 border border-brand-primary/20 rounded-full px-4 py-1.5">
                    <Star className="w-3.5 h-3.5 text-brand-primary fill-brand-primary" />
                    <span className="text-xs font-bold text-brand-primary">
                        Plano {USER.plan}
                    </span>
                </div>

                <p className="text-xs text-slate-400">Membro desde {USER.memberSince}</p>
            </div>

            {/* Seção: Conta */}
            <div className="mt-5 px-4">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 px-1">
                    Conta
                </p>
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-card overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
                    <SettingsRow
                        Icon={Shield}
                        label="Plano & Assinatura"
                        description={`Plano ${USER.plan} ativo`}
                    />
                    <SettingsRow
                        Icon={Bell}
                        label="Notificações"
                        description="WhatsApp e push habilitados"
                    />
                    <SettingsRow
                        Icon={Lock}
                        label="Segurança"
                        description="Senha e autenticação"
                    />
                </div>
            </div>

            {/* Seção: Suporte */}
            <div className="mt-5 px-4">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 px-1">
                    Suporte
                </p>
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-card overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
                    <SettingsRow
                        Icon={HelpCircle}
                        label="Central de Ajuda"
                        description="FAQ e tutoriais"
                    />
                    <SettingsRow
                        Icon={Info}
                        label="Sobre o Seal Enterprise"
                        description="v1.0.0"
                    />
                </div>
            </div>

            {/* Logout */}
            <div className="mt-5 px-4">
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-card overflow-hidden">
                    <SettingsRow
                        Icon={LogOut}
                        label="Sair da conta"
                        danger
                    />
                </div>
            </div>
        </div>
    );
}
