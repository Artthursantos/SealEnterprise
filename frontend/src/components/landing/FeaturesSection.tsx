import { TrendingUp, Package, Bot, BarChart2, Truck, Shield } from "lucide-react";

const features = [
  {
    Icon: TrendingUp,
    title: "Ranking em tempo real",
    description:
      "Algoritmo inteligente que organiza fornecedores pelo menor preço e melhor prazo de entrega.",
  },
  {
    Icon: Package,
    title: "Estoque ao vivo",
    description:
      "Integração direta com o ERP dos distribuidores para garantir que o produto esteja disponível.",
  },
  {
    Icon: Bot,
    title: "Pedidos automatizados",
    description:
      "Geração automática de ordens de compra e envio sincronizado para múltiplos fornecedores.",
  },
  {
    Icon: BarChart2,
    title: "Inteligência de Mercado",
    description:
      "Analise tendências de preços e antecipe-se às flutuações do mercado de atacado.",
  },
  {
    Icon: Truck,
    title: "Frete Instantâneo",
    description:
      "Cálculo de frete em tempo real para todos os fornecedores na sua região.",
  },
  {
    Icon: Shield,
    title: "Fornecedores Verificados",
    description:
      "Todos os distribuidores passam por processo de homologação e auditoria contínua.",
  },
];

export default function FeaturesSection() {
  return (
    <section id="funcionalidades" className="px-4 py-16 bg-white dark:bg-brand-bg-dark">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10">
          <h2 className="text-slate-900 dark:text-slate-100 text-2xl font-bold tracking-tight">
            Funcionalidades
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Tecnologia de ponta para o seu negócio.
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
