import { RefreshCw, Package, MessageCircle, ShieldCheck, Truck, HeadphonesIcon } from "lucide-react";

const features = [
  {
    Icon: RefreshCw,
    title: "Catálogo Atualizado",
    description: "Produtos e preços atualizados diariamente para você sempre comprar pelo melhor valor.",
  },
  {
    Icon: Package,
    title: "Estoque em Tempo Real",
    description: "Saiba exatamente o que está disponível antes de colocar no carrinho.",
  },
  {
    Icon: MessageCircle,
    title: "Pedido via WhatsApp",
    description: "Finalize a compra de forma rápida e sem burocracia diretamente pelo WhatsApp.",
  },
  {
    Icon: ShieldCheck,
    title: "Produtos Originais",
    description: "Trabalhamos apenas com produtos 100% originais, lacrados e com garantia.",
  },
  {
    Icon: Truck,
    title: "Entrega Rápida",
    description: "Enviamos para todo o Brasil com agilidade e rastreamento do pedido.",
  },
  {
    Icon: HeadphonesIcon,
    title: "Suporte Dedicado",
    description: "Atendimento personalizado do início ao fim da sua compra.",
  },
];

export default function FeaturesSection() {
  return (
    <section id="funcionalidades" className="px-4 py-16 bg-white dark:bg-brand-bg-dark">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10">
          <h2 className="text-slate-900 dark:text-slate-100 text-2xl font-bold tracking-tight">
            Por que comprar na Seal Store?
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Tudo que você precisa para comprar com confiança.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map(({ Icon, title, description }, i) => (
            <div
              key={i}
              className="p-5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex flex-col gap-3 transition-all hover:border-brand-primary/30"
            >
              <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-brand-primary/10 text-brand-primary">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-slate-900 dark:text-slate-100 font-bold text-base">{title}</h4>
                <p className="text-slate-600 dark:text-slate-400 text-sm mt-1 leading-relaxed">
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
