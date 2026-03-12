import Link from "next/link";

export default function CtaBannerSection() {
  return (
    <section className="px-4 py-12 bg-brand-bg-light dark:bg-brand-bg-dark">
      <div className="max-w-3xl mx-auto bg-brand-primary rounded-2xl p-8 md:p-12 text-center shadow-xl shadow-brand-primary/20 relative overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute -right-4 -top-4 size-24 bg-white/10 rounded-full blur-2xl" />
        <div className="absolute -left-4 -bottom-4 size-24 bg-black/5 rounded-full blur-2xl" />

        <h2 className="relative text-slate-900 text-2xl md:text-3xl font-black leading-tight">
          Pronto para comprar?
        </h2>
        <p className="relative text-slate-900/70 text-sm md:text-base mt-3 font-medium">
          Crie sua conta em segundos e acesse o catálogo completo.
        </p>
        <Link
          href="/registro"
          className="relative mt-6 inline-flex h-14 min-w-[240px] items-center justify-center rounded-xl bg-slate-900 px-8 text-white text-lg font-bold shadow-lg transition-transform active:scale-95"
        >
          Criar conta grátis
        </Link>
      </div>
    </section>
  );
}
