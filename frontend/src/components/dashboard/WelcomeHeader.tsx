import { Zap } from "lucide-react";

interface WelcomeHeaderProps {
  userName?: string;
}

export default function WelcomeHeader({ userName = "João Silva" }: WelcomeHeaderProps) {
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";

  return (
    <div className="px-5 pt-2 pb-4">
      <p className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider">
        {greeting}, {userName.split(" ")[0]}!
      </p>
      <h2 className="text-lg font-bold text-slate-800 dark:text-white leading-tight mt-0.5">
        O que vamos comprar hoje?
      </h2>

      {/* Quick-order CTA */}
      <button className="mt-4 w-full bg-brand-primary text-white font-bold py-4 px-6 rounded-2xl flex items-center justify-between shadow-lg shadow-brand-primary/20 active:scale-[0.98] transition-transform">
        <div className="flex items-center gap-3">
          <Zap className="w-6 h-6" strokeWidth={2.5} />
          <span className="text-base">Pedido Rápido</span>
        </div>
        <span className="text-sm opacity-80">›</span>
      </button>
    </div>
  );
}
