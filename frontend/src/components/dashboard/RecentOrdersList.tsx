import Link from "next/link";
import { mockOrders } from "@/data/mock/orders";
import { cn } from "@/lib/utils";

const statusMap: Record<string, { label: string; className: string }> = {
  em_transito: {
    label: "EM TRÂNSITO",
    className: "bg-brand-primary text-white",
  },
  aguardando: {
    label: "AGUARDANDO",
    className: "bg-amber-400 text-amber-950",
  },
  entregue: {
    label: "ENTREGUE",
    className: "bg-emerald-100 text-emerald-700",
  },
  cancelado: {
    label: "CANCELADO",
    className: "bg-red-100 text-red-600",
  },
};

export default function RecentOrdersList() {
  const recent = mockOrders.slice(0, 3);

  return (
    <section className="mt-10 px-5 md:mt-0 md:px-0">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-xl font-bold tracking-tight">Meus Pedidos</h2>
        <Link
          href="/pedidos"
          className="text-xs font-semibold text-brand-primary hover:underline"
        >
          Ver todos →
        </Link>
      </div>
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-card border border-slate-50 dark:border-slate-800 overflow-hidden divide-y divide-slate-50 dark:divide-slate-800">
        {recent.map((order) => {
          const status = statusMap[order.status] ?? {
            label: order.status,
            className: "bg-slate-100 text-slate-600",
          };
          const firstItem = order.items[0];
          const subtitle = firstItem
            ? `${firstItem.quantity}x ${firstItem.productName.split(" ").slice(0, 3).join(" ")}`
            : order.supplierName;

          return (
            <Link
              key={order.id}
              href="/pedidos"
              className="p-5 flex items-center justify-between active:bg-slate-50 dark:active:bg-slate-800 transition-colors"
            >
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-white">
                  {order.orderNumber}
                </p>
                <p className="text-xs text-slate-500 font-medium mt-0.5">{subtitle}</p>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <span
                  className={cn(
                    "text-[10px] font-black px-3 py-1.5 rounded-lg tracking-widest uppercase",
                    status.className
                  )}
                >
                  {status.label}
                </span>
                {order.estimatedDelivery && order.status === "em_transito" && (
                  <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-tighter">
                    Chega em breve
                  </p>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
