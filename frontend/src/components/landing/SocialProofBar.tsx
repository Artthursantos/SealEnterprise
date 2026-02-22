const stats = [
  { value: "5.000+", label: "Lojistas Ativos no Brasil" },
  { value: "150+", label: "Distribuidores Parceiros" },
  { value: "R$ 50M+", label: "Transacionados mensalmente" },
];

export default function SocialProofBar() {
  return (
    <section className="py-12 bg-white dark:bg-brand-bg-dark border-y border-brand-primary/5">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
          {stats.map((stat, i) => (
            <div
              key={i}
              className={`space-y-2 ${i === 1
                  ? "border-y md:border-y-0 md:border-x border-slate-100 dark:border-slate-800 py-8 md:py-0"
                  : ""
                }`}
            >
              <p className="text-brand-primary text-4xl md:text-5xl font-black tracking-tighter">
                {stat.value}
              </p>
              <p className="text-slate-500 dark:text-slate-400 font-medium text-sm md:text-base">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
