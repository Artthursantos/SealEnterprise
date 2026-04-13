"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ClipboardList,
  Package,
  Truck,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronDown,
  ChevronUp,
  Search,
  RefreshCw,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

type OrderStatus = "pending" | "confirmed" | "in_transit" | "delivered" | "cancelled";

const STATUS_CONFIG: Record<OrderStatus, { label: string; icon: typeof Clock; color: string; bg: string }> = {
  pending: { label: "Aguardando", icon: Clock, color: "text-amber-400", bg: "bg-amber-500/10" },
  confirmed: { label: "Confirmado", icon: Package, color: "text-blue-400", bg: "bg-blue-500/10" },
  in_transit: { label: "Em Trânsito", icon: Truck, color: "text-purple-400", bg: "bg-purple-500/10" },
  delivered: { label: "Entregue", icon: CheckCircle2, color: "text-emerald-400", bg: "bg-emerald-500/10" },
  cancelled: { label: "Cancelado", icon: XCircle, color: "text-red-400", bg: "bg-red-500/10" },
};

const ALL_STATUSES: OrderStatus[] = ["pending", "confirmed", "in_transit", "delivered", "cancelled"];

interface OrderItem {
  id: string;
  quantity: number;
  unit_price: number;
  product: { name: string; sku: string; model: string; image_url: string | null } | null;
}

interface Order {
  id: string;
  status: OrderStatus;
  total_price: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
  profile: { id: string; name: string; phone: string | null } | null;
  order_items: OrderItem[];
}

function formatBRL(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminPedidosPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const supabase = createClient();

  const loadOrders = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("orders")
      .select(`
        id, status, total_price, notes, created_at, updated_at,
        profile:profiles!orders_profile_id_fkey(id, name, phone),
        order_items(id, quantity, unit_price,
          product:products!order_items_product_id_fkey(name, sku, model, image_url)
        )
      `)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setOrders(data as unknown as Order[]);
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function updateStatus(orderId: string, newStatus: OrderStatus) {
    setUpdatingId(orderId);
    const { error } = await supabase
      .from("orders")
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq("id", orderId);

    if (!error) {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, status: newStatus, updated_at: new Date().toISOString() } : o
        )
      );
    }
    setUpdatingId(null);
  }

  const filtered = orders.filter((o) => {
    if (statusFilter !== "all" && o.status !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      const matchName = o.profile?.name?.toLowerCase().includes(q);
      const matchId = o.id.toLowerCase().includes(q);
      const matchProduct = o.order_items.some((i) =>
        i.product?.name?.toLowerCase().includes(q) || i.product?.model?.toLowerCase().includes(q)
      );
      if (!matchName && !matchId && !matchProduct) return false;
    }
    return true;
  });

  const statusCounts = orders.reduce<Record<string, number>>((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center">
            <ClipboardList className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Gerenciar Pedidos</h1>
            <p className="text-sm text-gray-500">{orders.length} pedidos no total</p>
          </div>
        </div>
        <button
          onClick={loadOrders}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.08] text-sm text-gray-300 transition-colors"
        >
          <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
          Atualizar
        </button>
      </div>

      {/* Status pills */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide">
        <button
          onClick={() => setStatusFilter("all")}
          className={cn(
            "px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors",
            statusFilter === "all"
              ? "bg-white/10 text-white"
              : "text-gray-500 hover:text-gray-300"
          )}
        >
          Todos ({orders.length})
        </button>
        {ALL_STATUSES.map((s) => {
          const cfg = STATUS_CONFIG[s];
          return (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5",
                statusFilter === s
                  ? `${cfg.bg} ${cfg.color}`
                  : "text-gray-500 hover:text-gray-300"
              )}
            >
              <cfg.icon className="w-3.5 h-3.5" />
              {cfg.label} ({statusCounts[s] || 0})
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          type="text"
          placeholder="Buscar por cliente, ID ou produto..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.06] text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-blue-500/40"
        />
      </div>

      {/* Orders list */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 rounded-2xl bg-white/[0.03] animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <ClipboardList className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-sm">Nenhum pedido encontrado</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => {
            const cfg = STATUS_CONFIG[order.status];
            const isExpanded = expandedId === order.id;
            const StatusIcon = cfg.icon;

            return (
              <motion.div
                key={order.id}
                layout
                className="bg-white/[0.03] border border-white/[0.06] rounded-2xl overflow-hidden"
              >
                {/* Order header row */}
                <button
                  onClick={() => setExpandedId(isExpanded ? null : order.id)}
                  className="w-full flex items-center gap-4 p-4 text-left hover:bg-white/[0.02] transition-colors"
                >
                  <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0", cfg.bg)}>
                    <StatusIcon className={cn("w-4 h-4", cfg.color)} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm font-bold text-white truncate">
                        {order.profile?.name || "Cliente desconhecido"}
                      </span>
                      <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full", cfg.bg, cfg.color)}>
                        {cfg.label}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-500">
                      {formatDate(order.created_at)} • {order.order_items.length} {order.order_items.length === 1 ? "item" : "itens"} • #{order.id.slice(0, 8)}
                    </p>
                  </div>

                  <span className="text-sm font-bold text-white flex-shrink-0">
                    {formatBRL(Number(order.total_price))}
                  </span>

                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-gray-500 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-500 flex-shrink-0" />
                  )}
                </button>

                {/* Expanded details */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-4 border-t border-white/[0.06] pt-4">
                        {/* Items */}
                        <p className="text-xs font-bold text-gray-400 uppercase mb-2">Itens do Pedido</p>
                        <div className="space-y-2 mb-4">
                          {order.order_items.map((item) => (
                            <div
                              key={item.id}
                              className="flex items-center gap-3 p-2.5 rounded-xl bg-white/[0.03]"
                            >
                              <div className="w-10 h-10 rounded-lg bg-white/[0.05] flex items-center justify-center flex-shrink-0 overflow-hidden">
                                {item.product?.image_url ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img src={item.product.image_url} alt="" className="h-full object-contain" />
                                ) : (
                                  <Package className="w-4 h-4 text-gray-600" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-bold text-white truncate">
                                  {item.product?.model || item.product?.name || "Produto removido"}
                                </p>
                                <p className="text-[11px] text-gray-500">
                                  {item.quantity}x {formatBRL(Number(item.unit_price))}
                                </p>
                              </div>
                              <span className="text-xs font-bold text-gray-300">
                                {formatBRL(Number(item.unit_price) * item.quantity)}
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Notes */}
                        {order.notes && (
                          <div className="mb-4 p-3 rounded-xl bg-amber-500/5 border border-amber-500/10">
                            <p className="text-xs font-bold text-amber-400 mb-1">Observações</p>
                            <p className="text-xs text-gray-300">{order.notes}</p>
                          </div>
                        )}

                        {/* Contact */}
                        {order.profile?.phone && (
                          <p className="text-xs text-gray-500 mb-4">
                            Telefone: <span className="text-gray-300">{order.profile.phone}</span>
                          </p>
                        )}

                        {/* Status updater */}
                        <div>
                          <p className="text-xs font-bold text-gray-400 uppercase mb-2">Alterar Status</p>
                          <div className="flex flex-wrap gap-2">
                            {ALL_STATUSES.map((s) => {
                              const sCfg = STATUS_CONFIG[s];
                              const isCurrent = order.status === s;
                              const isUpdating = updatingId === order.id;
                              return (
                                <button
                                  key={s}
                                  disabled={isCurrent || isUpdating}
                                  onClick={() => updateStatus(order.id, s)}
                                  className={cn(
                                    "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all",
                                    isCurrent
                                      ? `${sCfg.bg} ${sCfg.color} ring-1 ring-current`
                                      : "bg-white/[0.03] text-gray-500 hover:text-gray-300 hover:bg-white/[0.06]",
                                    (isCurrent || isUpdating) && "opacity-60 cursor-not-allowed"
                                  )}
                                >
                                  <sCfg.icon className="w-3 h-3" />
                                  {sCfg.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
