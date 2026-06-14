"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  ShieldCheck,
  ShieldOff,
  Search,
  Loader2,
  UserCog,
  Building2,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

interface Profile {
  id: string;
  name: string;
  company: string | null;
  phone: string | null;
  role: string;
  created_at: string | null;
  email?: string;
}

interface LojistaInfo {
  id: string;
  estado_uf: string;
  status_aprovacao: "pendente" | "aprovado" | "reprovado";
}

export default function UsuariosPage() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [ lojistas, setLojistas] = useState<Record<string, LojistaInfo>>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [approvingId, setApprovingId] = useState<string | null>(null);

  const loadProfiles = useCallback(async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    const { data: lojistaRows } = await supabase
      .from("lojistas")
      .select("id, estado_uf, status_aprovacao");

    if (data) {
      setProfiles(data as Profile[]);
    }
    if (lojistaRows) {
      const map: Record<string, LojistaInfo> = {};
      for (const row of lojistaRows as LojistaInfo[]) {
        map[row.id] = row;
      }
      setLojistas(map);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadProfiles();
  }, [loadProfiles]);

  async function toggleRole(profileId: string, currentRole: string) {
    setTogglingId(profileId);
    const newRole = currentRole === "admin" ? "user" : "admin";
    const supabase = createClient();
    const { error } = await supabase
      .from("profiles")
      .update({ role: newRole })
      .eq("id", profileId);

    if (!error) {
      setProfiles((prev) =>
        prev.map((p) => (p.id === profileId ? { ...p, role: newRole } : p))
      );
    }
    setTogglingId(null);
  }

  async function updateApproval(profileId: string, status: LojistaInfo["status_aprovacao"]) {
    setApprovingId(profileId);
    const supabase = createClient();
    const { error } = await supabase
      .from("lojistas")
      .update({ status_aprovacao: status })
      .eq("id", profileId);

    if (!error) {
      setLojistas((prev) => ({
        ...prev,
        [profileId]: {
          ...prev[profileId],
          status_aprovacao: status,
        },
      }));
    }
    setApprovingId(null);
  }

  const filtered = profiles.filter(
    (p) =>
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.company?.toLowerCase().includes(search.toLowerCase()) ||
      p.role?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-500">Carregando usuários...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-3">
          <UserCog className="w-6 h-6 text-violet-400" />
          Gestão de Usuários
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          {profiles.length} usuário{profiles.length !== 1 && "s"} cadastrado
          {profiles.length !== 1 && "s"}
        </p>
      </motion.div>

      {/* Search */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-6"
      >
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Buscar por nome, empresa ou role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-lg text-sm placeholder:text-gray-600 focus:outline-none focus:border-blue-500/40 focus:ring-1 focus:ring-blue-500/20 transition-all"
          />
        </div>
      </motion.div>

      {/* Users Table / Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-xl border border-white/[0.06] bg-white/[0.02] overflow-hidden"
      >
        {/* Desktop Table */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.06]">
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Nome
                </th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Empresa
                </th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Telefone
                </th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Role
                </th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Lojista
                </th>
                <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ação
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              <AnimatePresence>
                {filtered.map((profile, i) => (
                  <motion.tr
                    key={profile.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold",
                            profile.role === "admin"
                              ? "bg-blue-500/20 text-blue-400"
                              : "bg-gray-500/20 text-gray-400"
                          )}
                        >
                          {profile.name?.charAt(0)?.toUpperCase() ?? "?"}
                        </div>
                        <span className="font-medium">{profile.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-gray-400">
                      {profile.company || "—"}
                    </td>
                    <td className="px-5 py-3 text-gray-400">
                      {profile.phone || "—"}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium",
                          profile.role === "admin"
                            ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                            : "bg-gray-500/10 text-gray-400 border border-gray-500/20"
                        )}
                      >
                        {profile.role === "admin" ? (
                          <ShieldCheck className="w-3 h-3" />
                        ) : (
                          <Users className="w-3 h-3" />
                        )}
                        {profile.role}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      {lojistas[profile.id] ? (
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border",
                              lojistas[profile.id].status_aprovacao === "aprovado"
                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                : lojistas[profile.id].status_aprovacao === "reprovado"
                                  ? "bg-red-500/10 text-red-400 border-red-500/20"
                                  : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                            )}
                          >
                            {lojistas[profile.id].status_aprovacao}
                          </span>
                          <span className="text-[11px] text-gray-500">
                            {lojistas[profile.id].estado_uf}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[11px] text-gray-500">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        {lojistas[profile.id] && (
                          <>
                            <button
                              onClick={() => updateApproval(profile.id, "aprovado")}
                              disabled={approvingId === profile.id}
                              className={cn(
                                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                                "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/20",
                                approvingId === profile.id && "opacity-50"
                              )}
                            >
                              {approvingId === profile.id ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <CheckCircle2 className="w-3 h-3" />
                              )}
                              Aprovar
                            </button>
                            <button
                              onClick={() => updateApproval(profile.id, "reprovado")}
                              disabled={approvingId === profile.id}
                              className={cn(
                                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                                "bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20",
                                approvingId === profile.id && "opacity-50"
                              )}
                            >
                              {approvingId === profile.id ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <XCircle className="w-3 h-3" />
                              )}
                              Reprovar
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => toggleRole(profile.id, profile.role)}
                          disabled={togglingId === profile.id}
                          className={cn(
                            "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                            profile.role === "admin"
                              ? "bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20"
                              : "bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 border border-blue-500/20",
                            togglingId === profile.id && "opacity-50"
                          )}
                        >
                          {togglingId === profile.id ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : profile.role === "admin" ? (
                            <ShieldOff className="w-3 h-3" />
                          ) : (
                            <ShieldCheck className="w-3 h-3" />
                          )}
                          {profile.role === "admin"
                            ? "Revogar Admin"
                            : "Promover Admin"}
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="sm:hidden divide-y divide-white/[0.04]">
          {filtered.map((profile, i) => (
            <motion.div
              key={profile.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold",
                      profile.role === "admin"
                        ? "bg-blue-500/20 text-blue-400"
                        : "bg-gray-500/20 text-gray-400"
                    )}
                  >
                    {profile.name?.charAt(0)?.toUpperCase() ?? "?"}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{profile.name}</p>
                    <div className="flex items-center gap-1 text-[11px] text-gray-500">
                      <Building2 className="w-3 h-3" />
                      {profile.company || "Sem empresa"}
                    </div>
                    {lojistas[profile.id] && (
                      <div className="mt-1 flex items-center gap-2 text-[11px]">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-medium border",
                            lojistas[profile.id].status_aprovacao === "aprovado"
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                              : lojistas[profile.id].status_aprovacao === "reprovado"
                                ? "bg-red-500/10 text-red-400 border-red-500/20"
                                : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                          )}
                        >
                          {lojistas[profile.id].status_aprovacao}
                        </span>
                        <span className="text-gray-500">
                          {lojistas[profile.id].estado_uf}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <span
                  className={cn(
                    "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium",
                    profile.role === "admin"
                      ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                      : "bg-gray-500/10 text-gray-400 border border-gray-500/20"
                  )}
                >
                  {profile.role}
                </span>
              </div>
              <div className="space-y-2">
                {lojistas[profile.id] && (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => updateApproval(profile.id, "aprovado")}
                      disabled={approvingId === profile.id}
                      className={cn(
                        "flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all",
                        "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
                        approvingId === profile.id && "opacity-50"
                      )}
                    >
                      {approvingId === profile.id ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-3 h-3" />
                      )}
                      Aprovar
                    </button>
                    <button
                      onClick={() => updateApproval(profile.id, "reprovado")}
                      disabled={approvingId === profile.id}
                      className={cn(
                        "flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all",
                        "bg-red-500/10 text-red-400 border border-red-500/20",
                        approvingId === profile.id && "opacity-50"
                      )}
                    >
                      {approvingId === profile.id ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <XCircle className="w-3 h-3" />
                      )}
                      Reprovar
                    </button>
                  </div>
                )}
                <button
                  onClick={() => toggleRole(profile.id, profile.role)}
                  disabled={togglingId === profile.id}
                  className={cn(
                    "w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all",
                    profile.role === "admin"
                      ? "bg-red-500/10 text-red-400 border border-red-500/20"
                      : "bg-blue-500/10 text-blue-400 border border-blue-500/20",
                    togglingId === profile.id && "opacity-50"
                  )}
                >
                  {togglingId === profile.id ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : profile.role === "admin" ? (
                    <ShieldOff className="w-3 h-3" />
                  ) : (
                    <ShieldCheck className="w-3 h-3" />
                  )}
                  {profile.role === "admin" ? "Revogar Admin" : "Promover Admin"}
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="px-5 py-12 text-center text-sm text-gray-500">
            Nenhum usuário encontrado.
          </div>
        )}
      </motion.div>
    </div>
  );
}
