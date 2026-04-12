"use client";

import {
  RefreshCw,
  Package,
  MessageCircle,
  ShieldCheck,
  Truck,
  HeadphonesIcon,
} from "lucide-react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useRef, useState, type MouseEvent } from "react";
import { cn } from "@/lib/utils";

const features = [
  {
    Icon: RefreshCw,
    title: "Catálogo Atualizado",
    description:
      "Produtos e preços atualizados diariamente para você sempre comprar pelo melhor valor.",
  },
  {
    Icon: Package,
    title: "Estoque em Tempo Real",
    description:
      "Saiba exatamente o que está disponível antes de colocar no carrinho.",
  },
  {
    Icon: MessageCircle,
    title: "Pedido via WhatsApp",
    description:
      "Finalize a compra de forma rápida e sem burocracia diretamente pelo WhatsApp.",
  },
  {
    Icon: ShieldCheck,
    title: "Produtos Originais",
    description:
      "Trabalhamos apenas com produtos 100% originais, lacrados e com garantia.",
  },
  {
    Icon: Truck,
    title: "Entrega Rápida",
    description:
      "Enviamos para todo o Brasil com agilidade e rastreamento do pedido.",
  },
  {
    Icon: HeadphonesIcon,
    title: "Suporte Dedicado",
    description:
      "Atendimento personalizado do início ao fim da sua compra.",
  },
];

function FeatureCard({
  Icon,
  title,
  description,
  index,
}: {
  Icon: typeof RefreshCw;
  title: string;
  description: string;
  index: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });
  const prefersReduced = useReducedMotion();
  const [transform, setTransform] = useState("");

  function handleMouseMove(e: MouseEvent<HTMLDivElement>) {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -6;
    const rotateY = ((x - centerX) / centerX) * 6;
    setTransform(
      `perspective(600px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02,1.02,1.02)`
    );
  }

  function handleMouseLeave() {
    setTransform("");
  }

  return (
    <motion.div
      ref={ref}
      initial={prefersReduced ? {} : { opacity: 0, y: 40 }}
      animate={
        isInView
          ? { opacity: 1, y: 0 }
          : prefersReduced
            ? {}
            : { opacity: 0, y: 40 }
      }
      transition={{
        duration: 0.5,
        delay: index * 0.1,
        ease: [0.22, 1, 0.36, 1],
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: transform || undefined,
        transition: transform ? "transform 0.1s ease-out" : "transform 0.4s ease-out",
      }}
      className={cn(
        "group p-6 rounded-2xl border border-slate-100 dark:border-slate-800",
        "bg-white/70 dark:bg-slate-800/30 backdrop-blur-sm",
        "flex flex-col gap-4 transition-shadow duration-300",
        "hover:shadow-lg hover:shadow-brand-primary/5 hover:border-brand-primary/20"
      )}
    >
      <div className="h-12 w-12 flex items-center justify-center rounded-xl bg-brand-primary/10 text-brand-primary transition-colors group-hover:bg-brand-primary/15">
        <Icon className="w-6 h-6" strokeWidth={1.8} />
      </div>
      <div>
        <h4 className="text-brand-text-main dark:text-white font-black text-lg tracking-tight">
          {title}
        </h4>
        <p className="text-brand-text-muted dark:text-slate-400 text-sm mt-1.5 leading-relaxed">
          {description}
        </p>
      </div>
    </motion.div>
  );
}

export default function FeaturesSection() {
  return (
    <section className="px-4 py-20 md:py-28 bg-brand-bg-light dark:bg-brand-bg-dark relative">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-14 max-w-xl">
          <span className="text-brand-primary font-bold text-xs uppercase tracking-[0.25em] bg-brand-primary/10 px-4 py-1.5 rounded-full border border-brand-primary/10">
            Vantagens
          </span>
          <h2 className="text-brand-text-main dark:text-white text-3xl md:text-4xl font-black tracking-tight mt-5">
            Por que comprar na Seal Store?
          </h2>
          <p className="text-brand-text-muted dark:text-slate-400 text-base mt-3">
            Tudo que você precisa para comprar com confiança.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map(({ Icon, title, description }, i) => (
            <FeatureCard
              key={title}
              Icon={Icon}
              title={title}
              description={description}
              index={i}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
