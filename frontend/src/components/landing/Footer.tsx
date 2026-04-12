"use client";

import Link from "next/link";
import SealEnterpriseLogo from "@/components/shared/SealEnterpriseLogo";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const linkGroups: {
  title: string;
  items: { label: string; href: string }[];
}[] = [
    {
      title: "Loja",
      items: [
        { label: "Catálogo", href: "/catalogo" },
        { label: "Carrinho", href: "/carrinho" },
        { label: "Meus Pedidos", href: "/pedidos" },
      ],
    },
    {
      title: "Conta",
      items: [
        { label: "Login", href: "/login" },
        { label: "Criar Conta", href: "/registro" },
        { label: "Meu Perfil", href: "/perfil" },
      ],
    },
    {
      title: "Suporte",
      items: [
        { label: "WhatsApp", href: "#" },
        { label: "Contato", href: "#" },
      ],
    },
    {
      title: "Legal",
      items: [
        { label: "Termos", href: "#" },
        { label: "Privacidade", href: "#" },
      ],
    },
  ];

export default function Footer() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-40px" });

  return (
    <footer
      ref={ref}
      className="bg-brand-bg-dark text-slate-400 pt-16 pb-8 px-6 relative overflow-hidden"
    >
      {/* Subtle top gradient */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-primary/20 to-transparent" />

      <div className="max-w-7xl mx-auto relative">
        {/* Grid links */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16"
        >
          {linkGroups.map(({ title, items }) => (
            <div key={title} className="flex flex-col gap-4">
              <h4 className="text-white font-black text-xs uppercase tracking-[0.2em]">
                {title}
              </h4>
              <nav className="flex flex-col gap-2.5">
                {items.map(({ label, href }) => (
                  <Link
                    key={label}
                    href={href}
                    className="text-slate-500 text-sm hover:text-brand-primary transition-colors duration-200"
                  >
                    {label}
                  </Link>
                ))}
              </nav>
            </div>
          ))}
        </motion.div>

        {/* Bottom */}
        <div className="border-t border-slate-800/60 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <SealEnterpriseLogo height={18} />
          </div>
          <p className="text-xs text-slate-600 text-center">
            © {new Date().getFullYear()} Seal Store. Todos os direitos
            reservados.
            <br className="md:hidden" /> Feito com orgulho no Brasil.
          </p>
        </div>
      </div>
    </footer>
  );
}
