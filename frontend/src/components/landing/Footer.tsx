import Link from "next/link";
import { Shield } from "lucide-react";

const links = {
  Produto: ["Funcionalidades", "Preços", "Case Studies"],
  Suporte: ["Central de Ajuda", "Contato", "API Docs"],
  Empresa: ["Sobre Nós", "Carreiras", "Blog"],
};

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 pt-12 pb-8 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Grid links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          {Object.entries(links).map(([category, items]) => (
            <div key={category} className="flex flex-col gap-4">
              <h4 className="text-white font-bold text-sm uppercase tracking-widest">{category}</h4>
              <nav className="flex flex-col gap-2">
                {items.map((item) => (
                  <Link
                    key={item}
                    href="#"
                    className="text-slate-500 text-sm hover:text-brand-primary transition-colors"
                  >
                    {item}
                  </Link>
                ))}
              </nav>
            </div>
          ))}
          <div className="flex flex-col gap-4">
            <h4 className="text-white font-bold text-sm uppercase tracking-widest">Legal</h4>
            <nav className="flex flex-col gap-2">
              {["Termos", "Privacidade"].map((item) => (
                <Link key={item} href="#" className="text-slate-500 text-sm hover:text-brand-primary transition-colors">
                  {item}
                </Link>
              ))}
            </nav>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="bg-brand-primary p-1 rounded-lg">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="text-white font-bold text-base tracking-tight">Seal Enterprise</span>
          </div>
          <p className="text-xs text-slate-600 text-center">
            © {new Date().getFullYear()} Seal Enterprise Tecnologia Ltda. Todos os direitos reservados.
            <br className="md:hidden" />{" "}
            Feito com orgulho no Brasil.
          </p>
        </div>
      </div>
    </footer>
  );
}
