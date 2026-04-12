"use client";

import { ShoppingBag, ShoppingCart, MessageCircle } from "lucide-react";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
  type MotionValue,
} from "framer-motion";
import { useRef } from "react";

const steps = [
  {
    Icon: ShoppingBag,
    title: "Escolha seu produto",
    description:
      "Navegue pelo catálogo com filtros por modelo, armazenamento e cor.",
    step: "01",
  },
  {
    Icon: ShoppingCart,
    title: "Adicione ao carrinho",
    description:
      "Selecione a quantidade e revise seu pedido antes de finalizar.",
    step: "02",
  },
  {
    Icon: MessageCircle,
    title: "Finalize via WhatsApp",
    description:
      "Envie seu pedido com um clique. Confirmamos e entregamos para você.",
    step: "03",
  },
];

/* ── Per-step animated card ─────────────────────────────────────────── */

function AnimatedStepCard({
  Icon,
  title,
  description,
  step,
  index,
  totalSteps,
  scrollYProgress,
}: {
  Icon: typeof ShoppingBag;
  title: string;
  description: string;
  step: string;
  index: number;
  totalSteps: number;
  scrollYProgress: MotionValue<number>;
}) {
  const isLast = index === totalSteps - 1;

  // Each card's progress window: 0→1 over its slice of scrollYProgress
  const stepProgress = useTransform(
    scrollYProgress,
    [index / totalSteps, (index + 1) / totalSteps],
    [0, 1],
  );

  // Card envelope: fade in → hold → fade out (last stays)
  const cardOpacity = useTransform(
    stepProgress,
    isLast ? [0, 0.18, 1] : [0, 0.18, 0.72, 1],
    isLast ? [0, 1, 1] : [0, 1, 1, 0],
  );
  // Slide up on enter, drift up slightly on exit
  const cardY = useTransform(
    stepProgress,
    isLast ? [0, 0.28] : [0, 0.28, 1],
    isLast ? [48, 0] : [48, 0, -24],
  );

  // Staggered elements — icon first, then label, title, description
  const iconOpacity = useTransform(stepProgress, [0, 0.22], [0, 1]);
  const iconScale  = useTransform(stepProgress, [0, 0.26], [0.72, 1]);
  const iconY      = useTransform(stepProgress, [0, 0.28], [28, 0]);

  const labelOpacity = useTransform(stepProgress, [0.12, 0.32], [0, 1]);
  const labelY       = useTransform(stepProgress, [0.14, 0.34], [16, 0]);

  const titleOpacity = useTransform(stepProgress, [0.22, 0.42], [0, 1]);
  const titleY       = useTransform(stepProgress, [0.24, 0.44], [14, 0]);

  const descOpacity = useTransform(stepProgress, [0.34, 0.54], [0, 1]);
  const descY       = useTransform(stepProgress, [0.36, 0.56], [10, 0]);

  return (
    <motion.div
      style={{ opacity: cardOpacity, y: cardY }}
      className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center"
    >
      {/* Icon */}
      <motion.div
        style={{ opacity: iconOpacity, y: iconY, scale: iconScale }}
        className="mb-7 flex h-24 w-24 items-center justify-center rounded-3xl bg-[#0d1f33] border border-brand-primary/30 shadow-xl shadow-brand-primary/10"
      >
        <Icon className="w-10 h-10 text-brand-primary" strokeWidth={1.6} />
      </motion.div>

      {/* Step label */}
      <motion.span
        style={{ opacity: labelOpacity, y: labelY }}
        className="text-brand-primary/70 text-xs font-black tracking-[0.3em] uppercase mb-3"
      >
        Passo {step}
      </motion.span>

      {/* Title */}
      <motion.h3
        style={{ opacity: titleOpacity, y: titleY }}
        className="text-white text-3xl md:text-4xl font-black tracking-tight mb-5"
      >
        {title}
      </motion.h3>

      {/* Description */}
      <motion.p
        style={{ opacity: descOpacity, y: descY }}
        className="text-slate-400 text-base leading-relaxed max-w-sm"
      >
        {description}
      </motion.p>
    </motion.div>
  );
}

/* ── Scroll progress dot ────────────────────────────────────────────── */

function StepDot({
  index,
  totalSteps,
  scrollYProgress,
}: {
  index: number;
  totalSteps: number;
  scrollYProgress: MotionValue<number>;
}) {
  const isLast = index === totalSteps - 1;

  const dotProgress = useTransform(
    scrollYProgress,
    [index / totalSteps, (index + 1) / totalSteps],
    [0, 1],
  );

  const opacity = useTransform(
    dotProgress,
    isLast ? [0, 0.22, 1] : [0, 0.22, 0.78, 1],
    isLast ? [0.25, 1, 1] : [0.25, 1, 1, 0.25],
  );
  const width = useTransform(
    dotProgress,
    isLast ? [0, 0.25, 1] : [0, 0.25, 0.75, 1],
    isLast ? ["6px", "20px", "20px"] : ["6px", "20px", "20px", "6px"],
  );

  return (
    <motion.div
      style={{ opacity, width }}
      className="h-1.5 rounded-full bg-brand-primary"
    />
  );
}

/* ── Section ────────────────────────────────────────────────────────── */

export default function HowItWorksSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const N = steps.length;

  // Section height: N*80vh of scrollable range + 100vh viewport = (N*80+100)vh total
  // Each step gets 80/N% of scrollYProgress ≈ 33%
  const SCROLL_PER_STEP = 80; // vh per step
  const sectionHeight = `${N * SCROLL_PER_STEP + 100}vh`;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  /* ── Reduced-motion fallback: plain list ── */
  if (prefersReduced) {
    return (
      <section className="px-4 py-20 md:py-28 bg-brand-bg-dark relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(27,114,200,1) 1px, transparent 1px), linear-gradient(90deg, rgba(27,114,200,1) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
        <div className="max-w-lg mx-auto relative">
          <div className="mb-14 text-center">
            <span className="text-brand-primary font-bold text-xs uppercase tracking-[0.25em] bg-brand-primary/10 px-4 py-1.5 rounded-full border border-brand-primary/10">
              Processo
            </span>
            <h2 className="text-white text-3xl md:text-4xl font-black mt-5 tracking-tight">
              Como funciona
            </h2>
            <p className="text-slate-400 text-sm mt-3 max-w-sm mx-auto">
              Em três passos simples, você compra sem burocracia.
            </p>
          </div>
          <div className="space-y-12">
            {steps.map((s, i) => (
              <div key={i} className="flex gap-6">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#0d1f33] border border-brand-primary/30">
                  <s.Icon className="w-6 h-6 text-brand-primary" strokeWidth={1.8} />
                </div>
                <div className="flex flex-col pt-0.5">
                  <span className="text-brand-primary/70 text-xs font-black tracking-[0.3em] uppercase mb-1">
                    Passo {s.step}
                  </span>
                  <h3 className="text-white text-xl font-black tracking-tight">{s.title}</h3>
                  <p className="text-slate-400 text-sm mt-2 leading-relaxed max-w-xs">
                    {s.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  /* ── Sticky scroll sequence ── */
  return (
    <section
      ref={sectionRef}
      className="relative bg-brand-bg-dark"
      style={{ height: sectionHeight }}
    >
      {/* Grid background */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(27,114,200,1) 1px, transparent 1px), linear-gradient(90deg, rgba(27,114,200,1) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      {/* Sticky viewport */}
      <div className="sticky top-0 h-screen flex flex-col overflow-hidden">
        {/* Section header — always visible */}
        <div className="pt-16 pb-6 text-center flex-shrink-0 relative z-10">
          <span className="text-brand-primary font-bold text-xs uppercase tracking-[0.25em] bg-brand-primary/10 px-4 py-1.5 rounded-full border border-brand-primary/10">
            Processo
          </span>
          <h2 className="text-white text-3xl md:text-4xl font-black mt-4 tracking-tight">
            Como funciona
          </h2>
          <p className="text-slate-400 text-sm mt-2 max-w-sm mx-auto">
            Em três passos simples, você compra sem burocracia.
          </p>
        </div>

        {/* Cards area — all stack atop each other */}
        <div className="relative flex-1 min-h-0">
          {steps.map((s, i) => (
            <AnimatedStepCard
              key={i}
              Icon={s.Icon}
              title={s.title}
              description={s.description}
              step={s.step}
              index={i}
              totalSteps={N}
              scrollYProgress={scrollYProgress}
            />
          ))}
        </div>

        {/* Progress dots */}
        <div className="flex items-center justify-center gap-2 pb-10 flex-shrink-0">
          {steps.map((_, i) => (
            <StepDot
              key={i}
              index={i}
              totalSteps={N}
              scrollYProgress={scrollYProgress}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
