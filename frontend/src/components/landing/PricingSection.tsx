import { Check } from "lucide-react";
import { mockPricingPlans } from "@/data/mock/pricing-plans";
import { cn } from "@/lib/utils";

export default function PricingSection() {
  return (
    <section id="precos" className="px-4 py-16 bg-brand-bg-light dark:bg-brand-bg-dark">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Nossos Planos</h2>
          <div className="h-1 w-12 bg-brand-primary mx-auto mt-2 rounded-full" />
        </div>

        <div className="flex flex-col gap-6">
          {mockPricingPlans.map((plan) => (
            <div
              key={plan.id}
              className={cn(
                "flex flex-col gap-6 rounded-xl p-6 shadow-sm relative overflow-hidden",
                plan.highlighted
                  ? "border-2 border-brand-primary bg-white dark:bg-slate-900 shadow-xl"
                  : "border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
              )}
            >
              {plan.isPopular && (
                <div className="absolute top-0 right-0 bg-brand-primary text-slate-900 text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-bl-lg">
                  Mais Popular
                </div>
              )}

              {/* Price */}
              <div className="flex flex-col gap-1">
                <h3
                  className={cn(
                    "text-sm font-bold uppercase tracking-wider",
                    plan.highlighted ? "text-brand-primary" : "text-slate-500 dark:text-slate-400"
                  )}
                >
                  {plan.name}
                </h3>
                <div className="flex items-baseline gap-1">
                  {plan.price === null ? (
                    <span className="text-slate-900 dark:text-white text-4xl font-black">Custom</span>
                  ) : (
                    <>
                      <span className="text-slate-900 dark:text-white text-4xl font-black">
                        {plan.price === 0 ? "R$ 0" : `R$ ${plan.price}`}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400 text-base font-medium">/mês</span>
                    </>
                  )}
                </div>
                {plan.description && (
                  <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">{plan.description}</p>
                )}
              </div>

              {/* CTA */}
              <button
                className={cn(
                  "flex w-full items-center justify-center rounded-lg h-12 text-base font-bold transition-colors",
                  plan.highlighted
                    ? "bg-brand-primary text-slate-900 hover:bg-brand-primary-hover"
                    : plan.tier === "enterprise"
                      ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white hover:bg-slate-200"
                )}
              >
                {plan.ctaLabel}
              </button>

              {/* Features */}
              <div className="space-y-3">
                {plan.features.map((feature, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm">
                    <Check className="w-5 h-5 text-brand-primary flex-shrink-0" strokeWidth={2.5} />
                    <span className={cn("text-slate-700 dark:text-slate-300", i === 0 && plan.highlighted ? "font-semibold" : "")}>
                      {feature}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
