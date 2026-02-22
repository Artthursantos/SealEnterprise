"use client";

import { useState } from "react";
import Link from "next/link";
import { Shield, Menu, X } from "lucide-react";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <nav className="sticky top-0 z-50 w-full bg-white/80 dark:bg-[#0F231F]/80 backdrop-blur-md border-b border-brand-primary/10">
        <div className="flex items-center justify-between px-4 h-16 max-w-7xl mx-auto">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="bg-brand-primary p-1.5 rounded-lg">
              <Shield className="text-white w-5 h-5" />
            </div>
            <span className="text-slate-900 dark:text-white font-bold text-lg tracking-tight">
              Seal Enterprise
            </span>
          </Link>

          {/* Desktop links */}
          <div className="flex items-center gap-4">
            <Link
              href="#funcionalidades"
              className="hidden md:flex text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-brand-primary transition-colors"
            >
              Funcionalidades
            </Link>
            <Link
              href="#precos"
              className="hidden md:flex text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-brand-primary transition-colors"
            >
              Preços
            </Link>
            <Link
              href="/dashboard"
              className="text-brand-primary text-sm font-bold px-4 py-2 hover:bg-brand-primary/5 rounded-lg transition-all"
            >
              Entrar
            </Link>
            {/* Hamburger */}
            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="md:hidden text-slate-900 dark:text-white p-1"
              aria-label="Menu"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="absolute inset-0 bg-black/30"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute top-16 left-0 right-0 bg-white dark:bg-[#0F231F] border-b border-brand-primary/10 px-4 py-6 flex flex-col gap-4">
            <Link
              href="#funcionalidades"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-brand-primary transition-colors py-2"
            >
              Funcionalidades
            </Link>
            <Link
              href="#precos"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-brand-primary transition-colors py-2"
            >
              Preços
            </Link>
            <Link
              href="/dashboard"
              onClick={() => setMobileOpen(false)}
              className="text-brand-primary text-sm font-bold py-2"
            >
              Entrar
            </Link>
          </div>
        </div>
      )}
    </>
  );
}

