"use client";

import { Bell } from "lucide-react";
import SealEnterpriseLogo from "@/components/shared/SealEnterpriseLogo";

interface MobileHeaderProps {
  showSearch?: boolean;
}

export default function MobileHeader({
  showSearch = false,
}: MobileHeaderProps) {
  return (
    <header className="sticky top-0 z-50 bg-[#F4F7FC]/90 backdrop-blur-xl px-5 pt-5 pb-3 md:hidden">
      <div className="flex items-center justify-between">
        {/* Logo */}
        <SealEnterpriseLogo height={22} />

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
