import Link from "next/link";
import { ArrowRight, TrendingDown, ShieldCheck, Zap } from "lucide-react";

const rankedSuppliers = [
  { initial: "A", name: "Distribuidora Aliança", stock: "1.200 un.", price: "R$ 18,90", best: true },
  { initial: "B", name: "Logística Brasil Sul", stock: "450 un.", price: "R$ 19,45", best: false },
  { initial: "M", name: "Master Atacado", stock: "2.100 un.", price: "R$ 20,10", best: false },
];

export default function HeroSection() {
  return (
    <>
      {/* Hero */}
      <header className="relative pt-12 pb-16 px-4 overflow-hidden bg-brand-bg-light dark:bg-brand-bg-dark">
        <div className="max-w-7xl mx-auto text-center">
          {/* LIVE badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-primary/10 text-brand-primary text-xs font-bold mb-6">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-primary opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-primary" />
            </span>
            LIVE: RANKING DE PREÇOS ATUALIZADO
          </div>

          <h1 className="text-slate-900 dark:text-white text-4xl md:text-6xl font-black leading-[1.1] tracking-tight mb-6">
            O melhor preço do atacado,{" "}
            <span className="text-brand-primary">em tempo real.</span>
          </h1>

          <p className="text-slate-600 dark:text-slate-400 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Conectamos lojistas aos melhores distribuidores do Brasil com inteligência de dados e ranking de preços instantâneo.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 px-4">
            <Link
              href="/dashboard"
              className="w-full sm:w-auto min-w-[200px] bg-brand-primary hover:bg-brand-primary-hover text-white font-bold h-14 rounded-xl px-8 shadow-lg shadow-brand-primary/20 transition-all flex items-center justify-center gap-2"
            >
              Começar agora
              <ArrowRight className="w-5 h-5" />
            </Link>
            <button className="w-full sm:w-auto min-w-[200px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold h-14 rounded-xl px-8 hover:bg-slate-50 transition-all">
              Ver demonstração
            </button>
          </div>
        </div>
      </header>

      {/* Dashboard Mockup */}
      <section className="px-4 pb-16 bg-brand-bg-light dark:bg-brand-bg-dark">
        <div className="max-w-4xl mx-auto bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          {/* Browser chrome */}
          <div className="border-b border-slate-100 dark:border-slate-800 p-4 flex items-center justify-between">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-400" />
              <div className="w-3 h-3 rounded-full bg-amber-400" />
              <div className="w-3 h-3 rounded-full bg-emerald-400" />
            </div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Painel Seal Intelligence</div>
            <div className="w-10" />
          </div>

          <div className="p-4 md:p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-slate-900 dark:text-white font-bold text-xl">iPhone 15 Pro Max 256GB</h3>
                <p className="text-slate-400 text-sm">Atualizado há 2 minutos</p>
              </div>
              <div className="flex items-center gap-2 bg-brand-primary/5 px-3 py-1.5 rounded-lg border border-brand-primary/20">
                <TrendingDown className="w-4 h-4 text-brand-primary" />
                <span className="text-brand-primary font-bold text-sm">-12% esta semana</span>
              </div>
            </div>

            <div className="space-y-3">
              {rankedSuppliers.map((s, i) => (
                <div
                  key={i}
                  className={`flex items-center justify-between p-4 rounded-xl border transition-colors relative ${s.best
                      ? "border-2 border-brand-primary bg-brand-primary/5"
                      : i === 2
                        ? "border border-slate-100 dark:border-slate-800 opacity-60"
                        : "border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
                    }`}
                >
                  {s.best && (
                    <div className="absolute -top-3 left-4 bg-amber-400 text-slate-900 text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-tighter">
                      Melhor Preço
                    </div>
                  )}
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-600 dark:text-slate-400">
                      {s.initial}
                    </div>
                    <div>
                      <p className="text-slate-900 dark:text-white font-bold">{s.name}</p>
                      <p className="text-slate-500 text-xs">Estoque: {s.stock}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-black text-xl ${s.best ? "text-brand-primary" : "text-slate-700 dark:text-slate-300"}`}>
                      {s.price}
                    </p>
                    {s.best && <p className="text-slate-400 text-[10px]">Unidade</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex flex-wrap justify-center gap-8 md:gap-16">
              <div className="flex items-center gap-2 text-slate-400">
                <ShieldCheck className="w-4 h-4" />
                <span className="text-[10px] font-bold uppercase tracking-wider">Fornecedores Homologados</span>
              </div>
              <div className="flex items-center gap-2 text-slate-400">
                <Zap className="w-4 h-4" />
                <span className="text-[10px] font-bold uppercase tracking-wider">Cálculo de Frete Instantâneo</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
