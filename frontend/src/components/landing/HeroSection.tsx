import Link from "next/link";
import { ArrowRight, ShieldCheck, Truck, MessageCircle } from "lucide-react";

const trustItems = [
  { Icon: ShieldCheck, label: "Compra Segura" },
  { Icon: Truck, label: "Entrega Rápida" },
  { Icon: MessageCircle, label: "Suporte via WhatsApp" },
];

const mockProducts = [
  { name: "iPhone 15 Pro", storage: "256GB", color: "Titânio Natural", price: "R$ 7.299", image: "https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-15-pro-finish-select-202309-6-1inch-naturaltitanium?wid=400&hei=400&fmt=png-alpha" },
  { name: "iPhone 16 Pro Max", storage: "512GB", color: "Titânio Preto", price: "R$ 10.999", image: "https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-16-pro-finish-select-202409-6-9inch-deserttitanium?wid=400&hei=400&fmt=png-alpha" },
  { name: "iPhone 14", storage: "128GB", color: "Meia-noite", price: "R$ 4.299", image: "https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-14-finish-select-202209-6-1inch-midnight?wid=400&hei=400&fmt=png-alpha" },
];

export default function HeroSection() {
  return (
    <>
      {/* Hero */}
      <header className="relative pt-12 pb-16 px-4 overflow-hidden bg-brand-bg-light dark:bg-brand-bg-dark">
        <div className="max-w-7xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-primary/10 text-brand-primary text-xs font-bold mb-6">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-primary opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-primary" />
            </span>
            CATÁLOGO ATUALIZADO DIARIAMENTE
          </div>

          <h1 className="text-slate-900 dark:text-white text-4xl md:text-6xl font-black leading-[1.1] tracking-tight mb-6">
            Os melhores smartphones,{" "}
            <span className="text-brand-primary">sempre com o melhor preço.</span>
          </h1>

          <p className="text-slate-600 dark:text-slate-400 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Compre diretamente pelo site e finalize seu pedido de forma rápida e segura via WhatsApp.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 px-4">
            <Link
              href="/catalogo"
              className="w-full sm:w-auto min-w-[200px] bg-brand-primary hover:bg-brand-primary-hover text-white font-bold h-14 rounded-xl px-8 shadow-lg shadow-brand-primary/20 transition-all flex items-center justify-center gap-2"
            >
              Ver Catálogo
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/registro"
              className="w-full sm:w-auto min-w-[200px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold h-14 rounded-xl px-8 hover:bg-slate-50 transition-all flex items-center justify-center"
            >
              Criar conta grátis
            </Link>
          </div>
        </div>
      </header>

      {/* Product Mockup */}
      <section className="px-4 pb-16 bg-brand-bg-light dark:bg-brand-bg-dark">
        <div className="max-w-4xl mx-auto bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          {/* Browser chrome */}
          <div className="border-b border-slate-100 dark:border-slate-800 p-4 flex items-center justify-between">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-400" />
              <div className="w-3 h-3 rounded-full bg-amber-400" />
              <div className="w-3 h-3 rounded-full bg-emerald-400" />
            </div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Seal Store — Catálogo</div>
            <div className="w-10" />
          </div>

          <div className="p-4 md:p-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {mockProducts.map((p, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-slate-100 dark:border-slate-800 p-4 bg-slate-50/50 dark:bg-slate-800/30 flex flex-col gap-3"
                >
                  <div className="aspect-square w-full bg-slate-100 dark:bg-slate-700 rounded-xl flex items-center justify-center overflow-hidden p-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.image} alt={p.name} className="w-full h-full object-contain" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white text-sm">{p.name}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{p.storage} • {p.color}</p>
                  </div>
                  <p className="text-brand-primary font-black text-lg">{p.price}</p>
                  <div className="h-9 bg-brand-primary/10 rounded-lg flex items-center justify-center text-brand-primary text-xs font-bold">
                    Adicionar ao Carrinho
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex flex-wrap justify-center gap-8 md:gap-16">
              {trustItems.map(({ Icon, label }) => (
                <div key={label} className="flex items-center gap-2 text-slate-400">
                  <Icon className="w-4 h-4" />
                  <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
