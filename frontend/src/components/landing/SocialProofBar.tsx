const seals = [
  { emoji: "✓", label: "Produtos 100% originais" },
  { emoji: "✓", label: "Pagamento seguro" },
  { emoji: "✓", label: "Atendimento via WhatsApp" },
  { emoji: "✓", label: "Entrega para todo o Brasil" },
];

export default function SocialProofBar() {
  return (
    <section className="py-10 bg-white dark:bg-brand-bg-dark border-y border-brand-primary/5">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-wrap justify-center gap-x-10 gap-y-4">
          {seals.map((s, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="text-brand-primary font-black text-base">{s.emoji}</span>
              <span className="text-slate-700 dark:text-slate-300 font-semibold text-sm">{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
