"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Package, Users, TrendingUp, Clock } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface DashboardStats {
  totalProducts: number;
  totalUsers: number;
  recentUpdates: {
    id: string;
    name: string;
    price: number;
    updated_at: string | null;
  }[];
  activeProducts: number;
}

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  }),
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const supabase = createClient();

      const [productsRes, usersRes, recentRes, activeRes] = await Promise.all([
        supabase.from("products").select("id", { count: "exact", head: true }),
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase
          .from("products")
          .select("id, name, price, updated_at")
          .order("updated_at", { ascending: false })
          .limit(8),
        supabase
          .from("products")
          .select("id", { count: "exact", head: true })
          .eq("is_active", true),
      ]);

      setStats({
        totalProducts: productsRes.count ?? 0,
        totalUsers: usersRes.count ?? 0,
        recentUpdates: recentRes.data ?? [],
        activeProducts: activeRes.count ?? 0,
      });
      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-500">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  const kpis = [
    {
      label: "Total de Produtos",
      value: stats?.totalProducts ?? 0,
      icon: Package,
      color: "from-blue-500/20 to-blue-600/5",
      iconColor: "text-blue-400",
      borderColor: "border-blue-500/20",
    },
    {
      label: "Produtos Ativos",
      value: stats?.activeProducts ?? 0,
      icon: TrendingUp,
      color: "from-emerald-500/20 to-emerald-600/5",
      iconColor: "text-emerald-400",
      borderColor: "border-emerald-500/20",
    },
    {
      label: "Total de Usuários",
      value: stats?.totalUsers ?? 0,
      icon: Users,
      color: "from-violet-500/20 to-violet-600/5",
      iconColor: "text-violet-400",
      borderColor: "border-violet-500/20",
    },
  ];

  return (
    <div>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">
          Visão geral do sistema Seal Enterprise
        </p>
      </motion.div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {kpis.map((kpi, i) => (
          <motion.div
            key={kpi.label}
            custom={i}
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            className={`relative overflow-hidden rounded-xl border ${kpi.borderColor} bg-gradient-to-br ${kpi.color} p-5`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                  {kpi.label}
                </p>
                <p className="text-3xl font-bold mt-2 tabular-nums">
                  {kpi.value.toLocaleString("pt-BR")}
                </p>
              </div>
              <div
                className={`w-10 h-10 rounded-lg bg-white/[0.05] flex items-center justify-center ${kpi.iconColor}`}
              >
                <kpi.icon className="w-5 h-5" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Recent Updates */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="rounded-xl border border-white/[0.06] bg-white/[0.02] overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-white/[0.06] flex items-center gap-2">
          <Clock className="w-4 h-4 text-gray-500" />
          <h2 className="text-sm font-semibold">
            Últimas Atualizações de Preço
          </h2>
        </div>
        <div className="divide-y divide-white/[0.04]">
          {stats?.recentUpdates.length === 0 && (
            <div className="px-5 py-8 text-center text-sm text-gray-500">
              Nenhuma atualização recente encontrada.
            </div>
          )}
          {stats?.recentUpdates.map((product, i) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 + i * 0.05 }}
              className="px-5 py-3 flex items-center justify-between hover:bg-white/[0.02] transition-colors"
            >
              <div className="flex-1 min-w-0 mr-4">
                <p className="text-sm font-medium truncate">{product.name}</p>
                <p className="text-[11px] text-gray-500">
                  {product.updated_at
                    ? new Date(product.updated_at).toLocaleDateString("pt-BR", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "—"}
                </p>
              </div>
              <div className="text-right">
                <span className="text-sm font-semibold text-emerald-400 tabular-nums">
                  {product.price.toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  })}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
