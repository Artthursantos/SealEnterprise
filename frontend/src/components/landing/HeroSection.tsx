"use client";

import Link from "next/link";
import { ArrowRight, ShieldCheck, Truck, MessageCircle } from "lucide-react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { useRef } from "react";
import { cn } from "@/lib/utils";

const trustItems = [
  { Icon: ShieldCheck, label: "Compra Segura" },
  { Icon: Truck, label: "Entrega Rápida" },
  { Icon: MessageCircle, label: "Suporte via WhatsApp" },
];

const mockProducts = [
  {
    name: "iPhone 15 Pro",
    storage: "256GB",
    color: "Titânio Natural",
    price: "R$ 7.299",
    image:
      "https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-15-pro-finish-select-202309-6-1inch-naturaltitanium?wid=400&hei=400&fmt=png-alpha",
  },
  {
    name: "iPhone 16 Pro Max",
    storage: "512GB",
    color: "Titânio Preto",
    price: "R$ 10.999",
    image:
      "https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-16-pro-finish-select-202409-6-9inch-deserttitanium?wid=400&hei=400&fmt=png-alpha",
  },
  {
    name: "iPhone 14",
    storage: "128GB",
    color: "Meia-noite",
    price: "R$ 4.299",
    image:
      "https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-14-finish-select-202209-6-1inch-midnight?wid=400&hei=400&fmt=png-alpha",
  },
];

const headlineWords = ["Os", "melhores", "smartphones,"];
const subHeadline = ["sempre", "com", "o", "melhor", "preço."];

export default function HeroSection() {
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const mockupY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const mockupScale = useTransform(scrollYProgress, [0, 0.5], [1, 0.95]);

  const wordVariants = {
    hidden: { opacity: 0, y: 40, filter: "blur(8px)" },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: {
        delay: 0.15 + i * 0.08,
        duration: 0.6,
        ease: [0.22, 1, 0.36, 1] as const,
      },
    }),
  };

  const noMotion = {
    hidden: { opacity: 1, y: 0, filter: "blur(0px)" },
    visible: { opacity: 1, y: 0, filter: "blur(0px)" },
  };

  return (
    <section ref={sectionRef} className="relative overflow-hidden">
      {/* Background gradient orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-brand-primary/5 blur-3xl" />
        <div className="absolute -bottom-60 -left-40 w-[500px] h-[500px] rounded-full bg-brand-primary/3 blur-3xl" />
      </div>

      {/* Hero Text */}
      <header className="relative pt-20 md:pt-28 pb-12 px-4 bg-brand-bg-light dark:bg-brand-bg-dark">
        <div className="max-w-7xl mx-auto text-center">
          {/* Badge */}
          <motion.div
            initial={prefersReduced ? {} : { opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-primary/10 text-brand-primary text-xs font-bold mb-8 backdrop-blur-sm border border-brand-primary/10"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-primary opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-primary" />
            </span>
            CATÁLOGO ATUALIZADO DIARIAMENTE
          </motion.div>

          {/* Headline with stagger */}
          <h1 className="text-brand-text-main dark:text-white text-5xl md:text-7xl lg:text-8xl font-black leading-[0.95] tracking-[-0.03em] mb-4">
            {headlineWords.map((word, i) => (
              <motion.span
                key={word}
                custom={i}
                variants={prefersReduced ? noMotion : wordVariants}
                initial="hidden"
                animate="visible"
                className="inline-block mr-[0.25em]"
              >
                {word}
              </motion.span>
            ))}
            <br className="hidden md:block" />
            {subHeadline.map((word, i) => (
              <motion.span
                key={`sub-${word}`}
                custom={i + headlineWords.length}
                variants={prefersReduced ? noMotion : wordVariants}
                initial="hidden"
                animate="visible"
                className={cn(
                  "inline-block mr-[0.25em]",
                  "text-brand-primary"
                )}
              >
                {word}
              </motion.span>
            ))}
          </h1>

          {/* Subtitle */}
          <motion.p
            initial={prefersReduced ? {} : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.6, ease: "easeOut" }}
            className="text-brand-text-muted dark:text-slate-400 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Compre diretamente pelo site e finalize seu pedido de forma rápida e
            segura via WhatsApp.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={prefersReduced ? {} : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 0.5 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 px-4"
          >
            <Link
              href="/catalogo"
              className="group w-full sm:w-auto min-w-[220px] bg-brand-primary hover:bg-brand-primary-hover text-white font-bold h-14 rounded-2xl px-8 shadow-lg shadow-brand-primary/25 transition-all duration-300 flex items-center justify-center gap-2 hover:shadow-xl hover:shadow-brand-primary/30 hover:-translate-y-0.5"
            >
              Ver Catálogo
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/registro"
              className="w-full sm:w-auto min-w-[220px] bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border border-slate-200 dark:border-slate-700 text-brand-text-main dark:text-slate-200 font-bold h-14 rounded-2xl px-8 hover:bg-white dark:hover:bg-slate-800 transition-all duration-300 flex items-center justify-center hover:-translate-y-0.5"
            >
              Criar conta grátis
            </Link>
          </motion.div>
        </div>
      </header>

      {/* Product Mockup with Parallax */}
      <section className="px-4 pb-20 bg-brand-bg-light dark:bg-brand-bg-dark relative">
        <motion.div
          style={
            prefersReduced
              ? {}
              : { y: mockupY, scale: mockupScale }
          }
          initial={prefersReduced ? {} : { opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.3, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-4xl mx-auto"
        >
          <div className="rounded-2xl shadow-2xl shadow-brand-primary/10 border border-white/20 dark:border-slate-700/50 overflow-hidden bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl">
            {/* Browser chrome */}
            <div className="border-b border-slate-100 dark:border-slate-800 px-5 py-3.5 flex items-center justify-between bg-white/80 dark:bg-slate-900/80">
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-red-400/80" />
                <div className="w-3 h-3 rounded-full bg-amber-400/80" />
                <div className="w-3 h-3 rounded-full bg-emerald-400/80" />
              </div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
                Seal Store — Catálogo
              </div>
              <div className="w-14" />
            </div>

            {/* Cards Grid */}
            <div className="p-4 md:p-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {mockProducts.map((p, i) => (
                  <motion.div
                    key={i}
                    initial={prefersReduced ? {} : { opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: 1.5 + i * 0.15,
                      duration: 0.6,
                      ease: "easeOut",
                    }}
                    className="glass-card rounded-2xl p-4 flex flex-col gap-3 dark:bg-slate-800/40 dark:border-slate-700/30 dark:backdrop-blur-xl"
                  >
                    <div className="aspect-square w-full bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-700/50 dark:to-slate-800/50 rounded-xl flex items-center justify-center overflow-hidden p-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-full h-full object-contain drop-shadow-lg"
                      />
                    </div>
                    <div>
                      <p className="font-bold text-brand-text-main dark:text-white text-sm">
                        {p.name}
                      </p>
                      <p className="text-xs text-brand-text-muted mt-0.5">
                        {p.storage} · {p.color}
                      </p>
                    </div>
                    <p className="text-brand-primary font-black text-lg tracking-tight">
                      {p.price}
                    </p>
                    <div className="h-10 bg-brand-primary/10 hover:bg-brand-primary/15 rounded-xl flex items-center justify-center text-brand-primary text-xs font-bold transition-colors cursor-pointer">
                      Adicionar ao Carrinho
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Trust bar */}
            <div className="bg-slate-50/80 dark:bg-slate-800/50 p-4 border-t border-slate-100 dark:border-slate-800 backdrop-blur-sm">
              <div className="flex flex-wrap justify-center gap-8 md:gap-16">
                {trustItems.map(({ Icon, label }) => (
                  <div
                    key={label}
                    className="flex items-center gap-2 text-brand-text-muted"
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-[10px] font-bold uppercase tracking-[0.15em]">
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </section>
    </section>
  );
}
