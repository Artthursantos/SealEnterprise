import { ShoppingBag, ShoppingCart, MessageCircle } from "lucide-react";

const steps = [
  {
    Icon: ShoppingBag,
    title: "Escolha seu produto",
    description: "Navegue pelo catálogo com filtros por modelo, armazenamento e cor.",
  },
  {
    Icon: ShoppingCart,
    title: "Adicione ao carrinho",
    description: "Selecione a quantidade e revise seu pedido antes de finalizar.",
  },
  {
    Icon: MessageCircle,
    title: "Finalize via WhatsApp",
    description: "Envie seu pedido com um clique. Confirmamos e entregamos para você.",
  },
];

export default function HowItWorksSection() {
  return (
    <section id="funcionalidades" className="px-4 py-12 bg-brand-bg-light dark:bg-brand-bg-dark/50">
      <div className="max-w-md mx-auto">
        <div className="mb-10 text-center">
          <span className="text-brand-primary font-bold text-xs uppercase tracking-widest bg-brand-primary/10 px-3 py-1 rounded-full">
            Processo
          </span>
          <h2 className="text-slate-900 dark:text-slate-100 text-2xl font-bold mt-3">
            Como funciona
          </h2>
        </div>

        <div className="relative space-y-0">
          {/* Vertical line */}
          <div className="absolute left-6 top-4 bottom-4 w-0.5 bg-slate-200 dark:bg-slate-700" />

          {steps.map(({ Icon, title, description }, i) => (
            <div key={i} className={`relative flex gap-6 ${i < steps.length - 1 ? "pb-10" : ""}`}>
              <div className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white dark:bg-slate-800 border-2 border-brand-primary shadow-sm">
                <Icon className="w-5 h-5 text-brand-primary" strokeWidth={2} />
              </div>
              <div className="flex flex-col pt-1">
                <h3 className="text-slate-900 dark:text-slate-100 text-lg font-bold leading-none">
                  {title}
                </h3>
                <p className="text-slate-600 dark:text-slate-400 text-sm mt-2 leading-relaxed">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
