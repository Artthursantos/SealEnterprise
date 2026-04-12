"use client";

import Link from "next/link";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useRef, useMemo } from "react";

function FloatingParticles() {
  const particles = useMemo(() => {
    return Array.from({ length: 20 }, (_, i) => ({
      id: i,
      left: `${(i * 17 + 7) % 100}%`,
      top: `${(i * 23 + 13) % 100}%`,
      size: 2 + (i % 4),
      delay: (i * 0.3) % 6,
      duration: 4 + (i % 3) * 2,
    }));
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-white/20"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
          }}
          animate={{
            y: [-20, 20, -20],
            opacity: [0.2, 0.6, 0.2],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

export default function CtaBannerSection() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });
  const prefersReduced = useReducedMotion();

  return (
    <section className="px-4 py-16 md:py-24 bg-brand-bg-dark relative overflow-hidden">
      {/* Ambient gradient */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-brand-primary/10 rounded-full blur-[120px]" />
      </div>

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
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-3xl mx-auto bg-brand-primary rounded-3xl p-10 md:p-16 text-center shadow-2xl shadow-brand-primary/30 relative overflow-hidden"
      >
        {/* Particles */}
        {!prefersReduced && <FloatingParticles />}

        {/* Shimmer overlay */}
        <div className="absolute inset-0 shimmer-bg opacity-30 pointer-events-none" />

        <h2 className="relative text-white text-3xl md:text-4xl font-black leading-tight tracking-tight">
          Pronto para comprar?
        </h2>
        <p className="relative text-white/70 text-base md:text-lg mt-4 font-medium max-w-md mx-auto">
          Crie sua conta em segundos e acesse o catálogo completo.
        </p>

        {/* Ripple / Pulse button */}
        <div className="relative mt-8 inline-block">
          {/* Pulse ring */}
          {!prefersReduced && (
            <motion.div
              className="absolute inset-0 rounded-2xl bg-white/20"
              animate={{
                scale: [1, 1.15],
                opacity: [0.4, 0],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeOut",
              }}
            />
          )}
          <Link
            href="/registro"
            className="relative inline-flex h-14 min-w-[260px] items-center justify-center rounded-2xl bg-brand-bg-dark px-10 text-white text-lg font-bold shadow-lg transition-all duration-300 hover:shadow-xl hover:bg-brand-bg-dark/90 hover:-translate-y-0.5 active:scale-95"
          >
            Criar conta grátis
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
