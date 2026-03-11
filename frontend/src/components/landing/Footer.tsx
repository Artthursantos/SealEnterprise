import Link from "next/link";
import SealEnterpriseLogo from "@/components/shared/SealEnterpriseLogo";

const linkGroups: { title: string; items: { label: string; href: string }[] }[] = [
  {
    title: "Loja",
    items: [
      { label: "Catálogo", href: "/catalogo" },
      { label: "Carrinho", href: "/carrinho" },
      { label: "Meus Pedidos", href: "/pedidos" },
    ],
  },
  {
    title: "Conta",
    items: [
      { label: "Login", href: "/login" },
      { label: "Criar Conta", href: "/registro" },
      { label: "Meu Perfil", href: "/perfil" },
    ],
  },
  {
    title: "Suporte",
    items: [
      { label: "WhatsApp", href: "#" },
      { label: "Contato", href: "#" },
    ],
  },
  {
    title: "Legal",
    items: [
      { label: "Termos", href: "#" },
      { label: "Privacidade", href: "#" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 pt-12 pb-8 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Grid links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          {linkGroups.map(({ title, items }) => (
            <div key={title} className="flex flex-col gap-4">
              <h4 className="text-white font-bold text-sm uppercase tracking-widest">{title}</h4>
              <nav className="flex flex-col gap-2">
                {items.map(({ label, href }) => (
                  <Link
                    key={label}
                    href={href}
                    className="text-slate-500 text-sm hover:text-brand-primary transition-colors"
                  >
                    {label}
                  </Link>
                ))}
              </nav>
            </div>
          ))}
        </div>

        {/* Bottom */}
        <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <SealEnterpriseLogo height={18} />
          </div>
          <p className="text-xs text-slate-600 text-center">
            © {new Date().getFullYear()} Seal Store. Todos os direitos reservados.
            <br className="md:hidden" />{" "}
            Feito com orgulho no Brasil.
          </p>
        </div>
      </div>
    </footer>
  );
}
