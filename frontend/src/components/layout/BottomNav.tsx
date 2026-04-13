"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Store,
  ShoppingCart,
  ClipboardList,
  User,
} from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/dashboard", label: "Início", Icon: LayoutDashboard },
  { href: "/catalogo", label: "Catálogo", Icon: Store },
  { href: "/carrinho", label: "Carrinho", Icon: ShoppingCart },
  { href: "/pedidos", label: "Pedidos", Icon: ClipboardList },
  { href: "/perfil", label: "Perfil", Icon: User },
];

export default function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const totalItems = useCartStore((s) => s.totalItems);

  return (
    <nav className="fixed bottom-0 inset-x-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-t border-slate-100 dark:border-slate-800 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex justify-around items-center z-50 md:hidden">
      {tabs.map(({ href, label, Icon }) => {
        const isActive = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onMouseEnter={() => router.prefetch(href)}
            onTouchStart={() => router.prefetch(href)}
            className={cn(
              "flex flex-col items-center gap-0.5 transition-colors min-w-0 px-2 py-1",
              isActive ? "text-brand-primary" : "text-slate-400 active:text-brand-primary"
            )}
          >
            <div className="relative">
              <Icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 1.5} />
              {href === "/carrinho" && totalItems > 0 && (
                <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 bg-brand-primary text-white text-[9px] font-black rounded-full flex items-center justify-center px-0.5">
                  {totalItems > 99 ? "99+" : totalItems}
                </span>
              )}
            </div>
            <span className="text-[10px] font-bold leading-none">
              {label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
