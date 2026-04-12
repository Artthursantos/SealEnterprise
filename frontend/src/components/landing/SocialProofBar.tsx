"use client";

import { ShieldCheck, CreditCard, MessageCircle, Truck } from "lucide-react";
import { cn } from "@/lib/utils";

const seals = [
  { Icon: ShieldCheck, label: "Produtos 100% originais" },
  { Icon: CreditCard, label: "Pagamento seguro" },
  { Icon: MessageCircle, label: "Atendimento via WhatsApp" },
  { Icon: Truck, label: "Entrega para todo o Brasil" },
];

function MarqueeRow({ reverse = false }: { reverse?: boolean }) {
  return (
    <div
      className={cn(
        "flex gap-8 md:gap-12 items-center",
        "animate-marquee whitespace-nowrap",
        reverse && "animate-marquee-reverse"
      )}
    >
      {[...seals, ...seals, ...seals, ...seals].map((s, i) => (
        <div
          key={i}
          className="flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-brand-primary/5 border border-brand-primary/10 shrink-0"
        >
          <s.Icon className="w-4 h-4 text-brand-primary shrink-0" />
          <span className="text-brand-text-main dark:text-slate-300 font-semibold text-sm whitespace-nowrap">
            {s.label}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function SocialProofBar() {
  return (
    <section className="py-6 bg-white dark:bg-brand-bg-dark border-y border-brand-primary/5 overflow-hidden">
      <div className="flex gap-8 md:gap-12 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
        <MarqueeRow />
        <MarqueeRow />
      </div>
    </section>
  );
}
