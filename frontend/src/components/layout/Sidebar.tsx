"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    LayoutDashboard,
    Store,
    ShoppingCart,
    User,
    BarChart2,
    Package,
    ClipboardList,
    LogOut,
} from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import { cn } from "@/lib/utils";
import SealEnterpriseLogo from "@/components/shared/SealEnterpriseLogo";

const compradorItems = [
    { href: "/dashboard", label: "Dashboard", Icon: LayoutDashboard },
    { href: "/catalogo", label: "Catálogo", Icon: Store },
    { href: "/pedidos", label: "Pedidos", Icon: ClipboardList },
    { href: "/carrinho", label: "Carrinho", Icon: ShoppingCart },
    { href: "/perfil", label: "Perfil", Icon: User },
];

const fornecedorItems = [
    { href: "/dashboard", label: "Dashboard", Icon: LayoutDashboard },
    { href: "/rivais", label: "Análise de Rivais", Icon: BarChart2 },
    { href: "/meus-produtos", label: "Meus Produtos", Icon: Package },
    { href: "/perfil", label: "Perfil", Icon: User },
];

export default function Sidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const user = useAuthStore((s) => s.user);
    const signOut = useAuthStore((s) => s.signOut);
    const totalItems = useCartStore((s) => s.totalItems);

    const role = user?.role ?? "comprador";
    const items = role === "fornecedor" ? fornecedorItems : compradorItems;

    async function handleSignOut() {
        await signOut();
        router.replace("/login");
    }

    return (
        <aside className="hidden md:flex flex-col fixed left-0 top-0 h-screen w-60 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 z-40">
            {/* Logo */}
            <div className="px-6 h-16 flex items-center border-b border-slate-100 dark:border-slate-800 flex-shrink-0">
                <SealEnterpriseLogo height={20} />
            </div>

            {/* Nav items */}
            <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
                {items.map(({ href, label, Icon }) => {
                    const isActive = pathname.startsWith(href);
                    return (
                        <Link
                            key={href}
                            href={href}
                            className={cn(
                                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all group",
                                isActive
                                    ? "bg-brand-primary/10 text-brand-primary"
                                    : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-white"
                            )}
                        >
                            <Icon
                                className="w-[18px] h-[18px] flex-shrink-0"
                                strokeWidth={isActive ? 2.5 : 2}
                            />
                            <span className="flex-1">{label}</span>
                            {href === "/carrinho" && totalItems > 0 && (
                                <span className="min-w-[20px] h-5 bg-brand-primary text-white text-[10px] font-black rounded-full flex items-center justify-center px-1.5">
                                    {totalItems > 99 ? "99+" : totalItems}
                                </span>
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* User info + sign out */}
            {user && (
                <div className="px-3 pb-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-0.5 flex-shrink-0">
                    {/* User row */}
                    <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-primary to-blue-400 flex items-center justify-center flex-shrink-0">
                            <span className="text-white font-black text-xs">
                                {user.name.charAt(0).toUpperCase()}
                            </span>
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-slate-800 dark:text-white truncate leading-tight">
                                {user.name}
                            </p>
                            <p className="text-[10px] text-slate-400 truncate leading-tight mt-0.5">
                                {user.email}
                            </p>
                        </div>
                    </div>

                    {/* Logout */}
                    <button
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-all"
                    >
                        <LogOut className="w-[18px] h-[18px]" />
                        <span>Sair da conta</span>
                    </button>
                </div>
            )}
        </aside>
    );
}
