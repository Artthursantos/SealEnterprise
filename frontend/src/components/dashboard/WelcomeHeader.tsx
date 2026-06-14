"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { Zap } from "lucide-react";
import { useAuthStore } from "@/store/authStore";

export default function WelcomeHeader() {
  const prefersReduced = useReducedMotion();
  const user = useAuthStore((s) => s.user);
  const retailer = useAuthStore((s) => s.retailer);
  const firstName = user?.name?.split(" ")[0] ?? "Olá";
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";

  return (
    <motion.div initial={prefersReduced ? {} : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="px-5 pt-2 pb-4 md:px-6 md:pt-6 md:pb-5">
      <motion.div
        initial={prefersReduced ? {} : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider">
          {greeting}, {firstName}!
        </p>
        <h2 className="text-lg font-bold text-slate-800 dark:text-white leading-tight mt-0.5">
          O que vamos comprar hoje?
        </h2>
      </motion.div>

      {/* Quick-order CTA */}
      <motion.div
        initial={prefersReduced ? {} : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <Link
          href="/catalogo"
          className="mt-4 w-full md:max-w-xs bg-brand-primary text-white font-bold py-4 px-6 rounded-2xl flex items-center justify-between shadow-lg shadow-brand-primary/20 active:scale-[0.98] transition-transform"
        >
          <div className="flex items-center gap-3">
            <Zap className="w-6 h-6" strokeWidth={2.5} />
            <span className="text-base">Pedido Rápido</span>
          </div>
          <span className="text-sm opacity-80">›</span>
        </Link>
      </motion.div>

      {retailer && retailer.statusAprovacao !== "aprovado" && (
        <div className="mt-4 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-amber-700 dark:text-amber-300 rounded-2xl px-4 py-3">
          <p className="text-xs font-bold">Cadastro em análise</p>
          <p className="text-[11px] mt-0.5">
            Seus preços ficam disponíveis após aprovação.
          </p>
        </div>
      )}
    </motion.div>
  );
}
