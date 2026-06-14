"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Loader2,
  Save,
  Check,
  AlertTriangle,
  Building2,
  Calculator,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

const supabase = createClient();

interface Fornecedor {
  id: string;
  nome: string;
  uf: string | null;
  regime: string | null;
  cr_icms_pct: number;
  cr_icms_base_red: number | null;
  cr_pis_pct: number;
  cr_cof_pct: number;
  icms_saida_pct: number;
  icms_saida_base_red: number | null;
  pis_saida_pct: number;
  cof_saida_pct: number;
  markup_padrao: number | null;
}

interface CalcResult {
  crIcms: number;
  crPis: number;
  crCof: number;
  venda: number;
  icmsSaida: number;
  pisSaida: number;
  cofSaida: number;
  lucroBruto: number;
  irpj: number;
  csll: number;
  resultado: number;
  margem: number; // fraction (resultado / venda)
  prejuizo: boolean;
}

/**
 * Apuração tributária completa a partir do valor de aquisição, markup (em %)
 * e das taxas do fornecedor. Valores intermediários ficam sem arredondamento;
 * apenas o valor de venda é arredondado para inteiro (ROUND(..., 0)).
 */
function calcular(aquisicao: number, markupPct: number, f: Fornecedor): CalcResult {
  const icmsBaseRedEntrada = f.cr_icms_base_red ?? 1;
  const icmsBaseRedSaida = f.icms_saida_base_red ?? 1;
  const markupFactor = markupPct / 100;

  // Bloco 1 — Crédito de imposto (entrada)
  const crIcms = aquisicao * icmsBaseRedEntrada * f.cr_icms_pct;
  const crPis = (aquisicao - crIcms) * f.cr_pis_pct;
  const crCof = (aquisicao - crIcms) * f.cr_cof_pct;
  const venda = Math.round(aquisicao * (1 + markupFactor));

  // Bloco 2 — Imposto de saída
  const icmsSaida = venda * icmsBaseRedSaida * f.icms_saida_pct;
  const pisSaida = (venda - icmsSaida) * f.pis_saida_pct;
  const cofSaida = (venda - icmsSaida) * f.cof_saida_pct;
  const lucroBruto =
    venda - icmsSaida - pisSaida - cofSaida - (aquisicao - crIcms - crPis - crCof);

  // Bloco 3 — Resultado operacional
  const prejuizo = lucroBruto < 0;
  const irpj = prejuizo ? 0 : lucroBruto * 0.15;
  const csll = prejuizo ? 0 : lucroBruto * 0.09;
  const resultado = lucroBruto > 0 ? lucroBruto - irpj - csll : lucroBruto;
  const margem = venda > 0 ? resultado / venda : 0;

  return {
    crIcms,
    crPis,
    crCof,
    venda,
    icmsSaida,
    pisSaida,
    cofSaida,
    lucroBruto,
    irpj,
    csll,
    resultado,
    margem,
    prejuizo,
  };
}

function brl(n: number): string {
  return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function pct(fraction: number, digits = 2): string {
  return `${(fraction * 100).toLocaleString("pt-BR", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}%`;
}

/** Pill com uma taxa do fornecedor (somente leitura). */
function Pill({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.05] border border-white/[0.08] text-[11px] font-medium text-gray-300 whitespace-nowrap">
      <span className="text-gray-500">{label}:</span>
      <span className="text-white font-semibold">{value}</span>
    </span>
  );
}

/** Linha de valor calculado (somente leitura) dentro de um bloco. */
function CalcRow({
  label,
  formula,
  value,
  tone = "neutral",
}: {
  label: string;
  formula: string;
  value: string;
  tone?: "neutral" | "positive" | "negative" | "blue";
}) {
  const toneClass = {
    neutral: "text-white",
    positive: "text-emerald-400",
    negative: "text-red-400",
    blue: "text-blue-400",
  }[tone];

  return (
    <div className="flex-1 min-w-[140px] p-4 bg-white/[0.03] rounded-xl border border-white/[0.06]">
      <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">{label}</p>
      <p className={cn("text-lg font-bold mt-1 tabular-nums", toneClass)}>{value}</p>
      <p className="text-[10px] text-gray-600 mt-1">{formula}</p>
    </div>
  );
}

/** Linha de resultado destacada (Valor de venda, Lucro bruto, Resultado). */
function ResultRow({
  label,
  value,
  tone = "blue",
}: {
  label: string;
  value: string;
  tone?: "positive" | "negative" | "blue";
}) {
  const toneClass = {
    positive: "text-emerald-400",
    negative: "text-red-400",
    blue: "text-blue-400",
  }[tone];

  return (
    <div className="flex items-center justify-between px-4 py-3 mt-3 bg-white/[0.02] rounded-xl border border-white/[0.06]">
      <span className="text-sm font-semibold text-gray-300">{label}</span>
      <span className={cn("text-xl font-bold tabular-nums", toneClass)}>{value}</span>
    </div>
  );
}

export default function TributacaoTab({
  productId,
  isNew,
  onPriceSaved,
}: {
  productId: string;
  isNew: boolean;
  onPriceSaved?: (price: number) => void;
}) {
  const [loading, setLoading] = useState(true);
  const [fornecedor, setFornecedor] = useState<Fornecedor | null>(null);
  const [aquisicao, setAquisicao] = useState("");
  const [markup, setMarkup] = useState(""); // em % (ex: "2")
  const [markupPadrao, setMarkupPadrao] = useState<number | null>(null);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    if (isNew) {
      setLoading(false);
      return;
    }
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  async function loadData() {
    setLoading(true);
    setLoadError("");

    // 1. Produto -> fornecedor_id (+ custo como fallback de aquisição)
    const { data: produto, error: prodErr } = await supabase
      .from("products")
      .select("fornecedor_id, previous_price")
      .eq("id", productId)
      .single();

    if (prodErr || !produto) {
      setLoadError("Não foi possível carregar o produto.");
      setLoading(false);
      return;
    }

    if (!produto.fornecedor_id) {
      setLoadError(
        "Este produto não tem um fornecedor vinculado. Vincule um fornecedor para calcular a tributação."
      );
      setLoading(false);
      return;
    }

    // 2. Taxas do fornecedor
    const { data: forn, error: fornErr } = await supabase
      .from("fornecedores")
      .select("*")
      .eq("id", produto.fornecedor_id)
      .single();

    if (fornErr || !forn) {
      // PGRST116 = nenhuma linha retornada (provável RLS bloqueando a leitura).
      const err = fornErr as { code?: string; message?: string } | null;
      const semLinha = !forn || err?.code === "PGRST116";
      const detalhe = err?.message;
      setLoadError(
        semLinha
          ? "Fornecedor vinculado não encontrado. Verifique se há policy de RLS de leitura na tabela 'fornecedores' para o admin (migration 0002)."
          : `Erro ao carregar o fornecedor: ${detalhe ?? "desconhecido"}`
      );
      setLoading(false);
      return;
    }

    const fornData = forn as Fornecedor;
    setFornecedor(fornData);

    // markup_padrao pode estar como fração (0.02) ou percentual (2). Normaliza p/ %.
    const padraoRaw = fornData.markup_padrao ?? 0;
    const padraoPct = padraoRaw > 0 && padraoRaw <= 1 ? padraoRaw * 100 : padraoRaw;
    setMarkupPadrao(padraoPct);
    setMarkup(String(padraoPct));

    // 3. Último registro vigente do histórico
    const { data: historico } = await supabase
      .from("produto_precos_historico")
      .select("valor_aquisicao, markup_utilizado")
      .eq("produto_id", productId)
      .eq("vigente", true)
      .order("criado_em", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (historico) {
      setAquisicao(String(historico.valor_aquisicao ?? ""));
      if (historico.markup_utilizado != null) {
        const mkRaw = historico.markup_utilizado;
        const mkPct = mkRaw > 0 && mkRaw <= 1 ? mkRaw * 100 : mkRaw;
        setMarkup(String(mkPct));
      }
    } else if (produto.previous_price != null) {
      // Sem histórico: usa o custo do produto como ponto de partida.
      setAquisicao(String(produto.previous_price));
    }

    setLoading(false);
  }

  const aquisicaoNum = Number(aquisicao) || 0;
  const markupNum = Number(markup) || 0;

  const result = useMemo<CalcResult | null>(() => {
    if (!fornecedor || aquisicaoNum <= 0) return null;
    return calcular(aquisicaoNum, markupNum, fornecedor);
  }, [fornecedor, aquisicaoNum, markupNum]);

  const markupAlterado =
    markupPadrao != null && Math.abs(markupNum - markupPadrao) > 1e-9;

  async function handleSalvar() {
    if (!fornecedor || !result) return;
    setSaveError("");
    setSaving(true);

    try {
      // 1. Marca o registro vigente atual como não vigente.
      const { error: updErr } = await supabase
        .from("produto_precos_historico")
        .update({ vigente: false })
        .eq("produto_id", productId)
        .eq("vigente", true);
      if (updErr) throw new Error(updErr.message);

      // 2. Insere o novo registro vigente com todos os valores calculados.
      const { error: insErr } = await supabase
        .from("produto_precos_historico")
        .insert({
          produto_id: productId,
          fornecedor_id: fornecedor.id,
          valor_aquisicao: aquisicaoNum,
          markup_utilizado: markupNum,
          valor_venda: result.venda,
          cr_icms: result.crIcms,
          cr_pis: result.crPis,
          cr_cof: result.crCof,
          icms_saida: result.icmsSaida,
          pis_saida: result.pisSaida,
          cof_saida: result.cofSaida,
          lucro_bruto: result.lucroBruto,
          irpj: result.irpj,
          csll: result.csll,
          resultado_operacional: result.resultado,
          margem_pct: result.margem * 100,
          vigente: true,
          criado_em: new Date().toISOString(),
        });
      if (insErr) throw new Error(insErr.message);

      // 3. Atualiza o preço de venda do produto.
      const { error: prodErr } = await supabase
        .from("products")
        .update({ price: result.venda, updated_at: new Date().toISOString() })
        .eq("id", productId);
      if (prodErr) throw new Error(prodErr.message);

      onPriceSaved?.(result.venda);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Erro ao salvar tributação");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-gray-500">
        <Loader2 className="w-5 h-5 animate-spin mr-2" />
        Carregando dados fiscais...
      </div>
    );
  }

  if (isNew) {
    return (
      <div className="flex flex-col items-center py-16 text-center text-gray-500">
        <Calculator className="w-10 h-10 mb-3 text-gray-700" />
        <p className="text-sm">Salve o produto primeiro para calcular a tributação.</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex items-start gap-2 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-sm text-amber-400">
        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
        {loadError}
      </div>
    );
  }

  if (!fornecedor) return null;

  const baseRedEntrada = fornecedor.cr_icms_base_red ?? 1;
  const baseRedSaida = fornecedor.icms_saida_base_red ?? 1;

  return (
    <div className="space-y-6">
      {/* Cabeçalho do fornecedor */}
      <div className="flex items-center gap-3 p-4 bg-white/[0.03] rounded-xl border border-white/[0.06]">
        <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0">
          <Building2 className="w-5 h-5 text-blue-400" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white truncate">{fornecedor.nome}</p>
          <p className="text-xs text-gray-500">
            {fornecedor.uf ?? "—"} · {fornecedor.regime ?? "Regime não informado"}
          </p>
        </div>
      </div>

      {/* Pills de taxas (somente leitura) */}
      <div className="flex flex-wrap gap-2">
        <Pill label="CR.ICMS" value={pct(fornecedor.cr_icms_pct)} />
        <Pill label="CR.PIS" value={pct(fornecedor.cr_pis_pct)} />
        <Pill label="CR.COF" value={pct(fornecedor.cr_cof_pct)} />
        <Pill label="ICMS saída" value={pct(fornecedor.icms_saida_pct)} />
        {fornecedor.uf && <Pill label="UF" value={fornecedor.uf} />}
        {fornecedor.regime && <Pill label="Regime" value={fornecedor.regime} />}
      </div>

      {/* Inputs editáveis */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
            Valor de aquisição (R$)
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-gray-500">
              R$
            </span>
            <input
              type="number"
              step="0.01"
              value={aquisicao}
              onChange={(e) => setAquisicao(e.target.value)}
              placeholder="0,00"
              className="w-full bg-white/[0.05] border border-white/[0.08] rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/40 transition-all"
            />
          </div>
        </div>
        <div>
          <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
            Markup %
          </label>
          <div className="relative">
            <input
              type="number"
              step="0.1"
              value={markup}
              onChange={(e) => setMarkup(e.target.value)}
              placeholder="0,0"
              className="w-full bg-white/[0.05] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/40 transition-all"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-gray-500">
              %
            </span>
          </div>
          <p className="text-[10px] text-gray-600 mt-1">
            padrão do fornecedor: {markupPadrao != null ? `${markupPadrao}%` : "—"}
          </p>
        </div>
      </div>

      {/* Aviso de markup alterado */}
      <AnimatePresence>
        {markupAlterado && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-400"
          >
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            Markup alterado do padrão do fornecedor ({markupPadrao}%).
          </motion.div>
        )}
      </AnimatePresence>

      {result && (
        <>
          {/* Bloco 1 — Crédito de imposto (entrada) */}
          <div>
            <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-3">
              1 — Crédito de imposto (entrada)
            </p>
            <div className="flex flex-wrap gap-3">
              <CalcRow
                label="CR. ICMS"
                value={brl(result.crIcms)}
                formula={`${pct(fornecedor.cr_icms_pct)} × aquisição${
                  baseRedEntrada !== 1 ? ` × ${pct(baseRedEntrada)}` : ""
                }`}
              />
              <CalcRow
                label="CR. PIS"
                value={brl(result.crPis)}
                formula={`${pct(fornecedor.cr_pis_pct)} × (aq − icms)`}
              />
              <CalcRow
                label="CR. COFINS"
                value={brl(result.crCof)}
                formula={`${pct(fornecedor.cr_cof_pct)} × (aq − icms)`}
              />
            </div>
            <ResultRow label="Valor de venda gerado" value={brl(result.venda)} tone="blue" />
          </div>

          {/* Bloco 2 — Imposto de saída */}
          <div>
            <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-3">
              2 — Imposto de saída
            </p>
            <div className="flex flex-wrap gap-3">
              <CalcRow
                label="ICMS saída"
                value={brl(result.icmsSaida)}
                formula={`${pct(fornecedor.icms_saida_pct)} × venda${
                  baseRedSaida !== 1 ? ` × ${pct(baseRedSaida)}` : ""
                }`}
              />
              <CalcRow
                label="PIS saída"
                value={brl(result.pisSaida)}
                formula={`${pct(fornecedor.pis_saida_pct)} × (venda − icms)`}
              />
              <CalcRow
                label="COFINS saída"
                value={brl(result.cofSaida)}
                formula={`${pct(fornecedor.cof_saida_pct)} × (venda − icms)`}
              />
            </div>
            <ResultRow
              label="Lucro bruto"
              value={result.prejuizo ? "PREJUÍZO" : brl(result.lucroBruto)}
              tone={result.lucroBruto >= 0 ? "positive" : "negative"}
            />
          </div>

          {/* Bloco 3 — Resultado operacional */}
          <div>
            <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-3">
              3 — Resultado operacional
            </p>
            <div className="flex flex-wrap gap-3">
              <CalcRow
                label="IRPJ"
                value={result.prejuizo ? "PREJUÍZO" : brl(result.irpj)}
                formula="15% × lucro bruto"
                tone={result.prejuizo ? "negative" : "neutral"}
              />
              <CalcRow
                label="CSLL"
                value={result.prejuizo ? "PREJUÍZO" : brl(result.csll)}
                formula="9% × lucro bruto"
                tone={result.prejuizo ? "negative" : "neutral"}
              />
            </div>
            <div className="flex items-center justify-between px-4 py-3 mt-3 bg-white/[0.02] rounded-xl border border-white/[0.06]">
              <div>
                <span className="text-sm font-semibold text-gray-300">Resultado operacional</span>
                <span className="block text-[10px] text-gray-600 mt-0.5">
                  margem: {pct(result.margem)}
                </span>
              </div>
              <span
                className={cn(
                  "text-xl font-bold tabular-nums",
                  result.resultado >= 0 ? "text-emerald-400" : "text-red-400"
                )}
              >
                {brl(result.resultado)}
              </span>
            </div>
          </div>

          {/* Erro de salvamento */}
          <AnimatePresence>
            {saveError && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400"
              >
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {saveError}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Ação de salvar */}
          <div className="flex justify-end pt-2">
            <button
              onClick={handleSalvar}
              disabled={saving}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : saved ? (
                <Check className="w-4 h-4" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {saving ? "Salvando..." : saved ? "Salvo com sucesso!" : "Salvar tributação"}
            </button>
          </div>
        </>
      )}

      {/* Toast de confirmação */}
      <AnimatePresence>
        {saved && (
          <motion.div
            initial={{ opacity: 0, y: 20, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 20, x: "-50%" }}
            className="fixed bottom-6 left-1/2 z-50 flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 text-white text-sm font-semibold shadow-lg shadow-emerald-500/30"
          >
            <Check className="w-4 h-4" />
            Salvo com sucesso
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
