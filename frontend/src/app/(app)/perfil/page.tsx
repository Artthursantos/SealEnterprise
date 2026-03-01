"use client";

import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";
import {
    Bell,
    ChevronRight,
    HelpCircle,
    Info,
    Lock,
    LogOut,
    PackageSearch,
    Shield,
    ShoppingBag,
    Star,
    Store,
} from "lucide-react";

const roleConfig = {
    comprador: {
        label: "Comprador",
        Icon: ShoppingBag,
        className: "from-blue-500/10 to-teal-400/10 border-blue-400/20 text-blue-600 dark:text-blue-400",
        iconClassName: "text-blue-500 fill-blue-500",
    },
    fornecedor: {
        label: "Fornecedor",
        Icon: Store,
        className: "from-amber-500/10 to-orange-400/10 border-amber-400/20 text-amber-600 dark:text-amber-400",
        iconClassName: "text-amber-500 fill-amber-500",
    },
} as const;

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
    const router = useRouter();
    const user = useAuthStore((s) => s.user);
    const signOut = useAuthStore((s) => s.signOut);

    async function handleSignOut() {
        await signOut();
        router.replace("/login");
    }

    if (!user) {
        return (
            <div className="flex flex-col items-center justify-center gap-3 py-24 px-6 text-center">
                <PackageSearch className="w-12 h-12 text-slate-300" />
                <p className="text-sm text-slate-400">Nenhum usuário autenticado.</p>
            </div>
        );
    }

    const role = roleConfig[user.role];
    const RoleIcon = role.Icon;

    return (
        <div className="min-h-screen bg-brand-bg-light dark:bg-slate-950 pb-28 md:max-w-2xl md:mx-auto md:pb-12">
            {/* Hero do perfil */}
            <div className="bg-white dark:bg-slate-900 px-5 pt-8 pb-6 flex flex-col items-center text-center gap-3 shadow-card md:rounded-2xl md:mt-6 md:mx-4">
                <Avatar name={user.name} />
                <div>
                    <h1 className="text-xl font-black text-slate-900 dark:text-white leading-tight">
                        {user.name}
                    </h1>
                    <p className="text-sm text-slate-500 mt-0.5">{user.email}</p>
                    {user.company && (
                        <p className="text-xs text-slate-400 mt-0.5">{user.company}</p>
                    )}
                </div>

                {/* Badges: role + plano */}
                <div className="flex items-center gap-2 flex-wrap justify-center">
                    {/* Role badge */}
                    <div
                        className={cn(
                            "flex items-center gap-1.5 bg-gradient-to-r border rounded-full px-3.5 py-1.5",
                            role.className
                        )}
                    >
                        <RoleIcon className={cn("w-3.5 h-3.5", role.iconClassName)} />
                        <span className="text-xs font-bold">{role.label}</span>
                    </div>

                    {/* Plan badge */}
                    <div className="flex items-center gap-1.5 bg-gradient-to-r from-brand-primary/10 to-emerald-400/10 border border-brand-primary/20 rounded-full px-3.5 py-1.5">
                        <Star className="w-3.5 h-3.5 text-brand-primary fill-brand-primary" />
                        <span className="text-xs font-bold text-brand-primary">
                            Plano {user.planName}
                        </span>
                    </div>
                </div>

                <p className="text-xs text-slate-400">Membro desde {user.memberSince}</p>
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
                        description={`Plano ${user.planName} ativo`}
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
                        onClick={handleSignOut}
                    />
                </div>
            </div>
        </div>
    );
}
