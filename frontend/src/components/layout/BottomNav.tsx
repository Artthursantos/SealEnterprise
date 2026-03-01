"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Store,
  ShoppingCart,
  User,
  BarChart2,
  Package,
} from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import { cn } from "@/lib/utils";

const compradorTabs = [
  { href: "/dashboard", label: "Início", Icon: LayoutDashboard },
  { href: "/catalogo", label: "Catálogo", Icon: Store },
  { href: "/carrinho", label: "Carrinho", Icon: ShoppingCart },
  { href: "/perfil", label: "Perfil", Icon: User },
];

const fornecedorTabs = [
  { href: "/dashboard", label: "Início", Icon: LayoutDashboard },
  { href: "/rivais", label: "Rivais", Icon: BarChart2 },
  { href: "/meus-produtos", label: "Produtos", Icon: Package },
  { href: "/perfil", label: "Perfil", Icon: User },
];

export default function BottomNav() {
  const pathname = usePathname();
  const totalItems = useCartStore((s) => s.totalItems);
  const role = useAuthStore((s) => s.user?.role ?? "comprador");

  const tabs = role === "fornecedor" ? fornecedorTabs : compradorTabs;

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white/80 backdrop-blur-2xl border-t border-slate-100 px-6 pt-3 pb-8 flex justify-between items-center z-50 md:hidden">
      {tabs.map(({ href, label, Icon }) => {
        const isActive = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex flex-col items-center gap-1 transition-colors",
              isActive ? "text-brand-primary" : "text-slate-300 hover:text-brand-primary"
            )}
          >
            <div className="relative">
              <Icon className="w-6 h-6" strokeWidth={isActive ? 2.5 : 1.5} />
              {href === "/carrinho" && totalItems > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 bg-brand-primary text-white text-[9px] font-black rounded-full flex items-center justify-center px-0.5">
                  {totalItems > 99 ? "99+" : totalItems}
                </span>
              )}
            </div>
            <span className="text-[10px] font-black uppercase tracking-tighter leading-none">
              {label}
            </span>
          </Link>
        );
      })}
      {/* iOS home indicator */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1.5 bg-slate-200 rounded-full" />
    </nav>
  );
}
