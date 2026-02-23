"use client";

import { Bell } from "lucide-react";
import { useAuthStore } from "@/store/authStore";

interface MobileHeaderProps {
  showSearch?: boolean;
}

export default function MobileHeader({
  showSearch = false,
}: MobileHeaderProps) {
  const user = useAuthStore((s) => s.user);
  const userName = user?.name ?? "Usuário";
  return (
    <header className="sticky top-0 z-50 bg-[#F5F8F8]/90 backdrop-blur-xl px-5 pt-6 pb-3">
      <div className="flex items-center justify-between">
        {/* Avatar + greeting */}
        <div className="flex items-center gap-3">
          <div className="size-11 rounded-full p-0.5 bg-gradient-to-tr from-brand-primary to-emerald-400 flex-shrink-0">
            <div className="w-full h-full rounded-full bg-brand-bg-dark flex items-center justify-center">
              <span className="text-white font-bold text-base">
                {userName.charAt(0).toUpperCase()}
              </span>
            </div>
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider">
              Bem-vindo de volta
            </p>
            <h1 className="text-xl font-bold leading-none text-slate-800">
              {userName}
            </h1>
          </div>
        </div>

        {/* Notification bell */}
        <button className="relative p-2.5 bg-white rounded-full shadow-card transition-transform active:scale-95">
          <Bell className="w-5 h-5 text-slate-600" strokeWidth={1.5} />
          <span className="absolute top-2.5 right-2.5 size-2.5 bg-brand-primary rounded-full border-2 border-white" />
        </button>
      </div>

      {/* Optional search */}
      {showSearch && (
        <div className="relative mt-4">
          <svg
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            viewBox="0 0 24 24"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder="Buscar modelos, marcas ou fornecedores..."
            className="w-full bg-white border-none rounded-2xl py-4 pl-12 pr-4 text-sm shadow-card focus:ring-2 focus:ring-brand-primary/30 transition-all placeholder:text-slate-400 font-medium outline-none"
          />
        </div>
      )}
    </header>
  );
}
