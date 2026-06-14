"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Save,
  Loader2,
  Package,
  Trash2,
  Eye,
  EyeOff,
  Check,
  ImageIcon,
  Upload,
  X,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import TributacaoTab from "@/components/admin/TributacaoTab";

const supabase = createClient();

const BUCKET = "product-images";

/** Extract the filename from a full Supabase Storage URL */
function extractStorageFilename(url: string): string | null {
  if (!url) return null;
  const prefix = `/storage/v1/object/public/${BUCKET}/`;
  const idx = url.indexOf(prefix);
  if (idx !== -1) return url.slice(idx + prefix.length);
  // Fallback: last segment of the URL
  const parts = url.split("/");
  return parts[parts.length - 1] || null;
}

const CONDITION_OPTIONS = [
  { value: "novo", label: "Novo" },
  { value: "seminovo_ouro", label: "Seminovo Ouro" },
  { value: "seminovo_prata", label: "Seminovo Prata" },
  { value: "seminovo_bat70", label: "Seminovo BAT70" },
];

const BRAND_OPTIONS = ["Apple", "Samsung", "Motorola", "Xiaomi"];

const TABS = [
  { id: "geral", label: "Dados Gerais" },
  { id: "precos", label: "Preços" },
  { id: "tributacao", label: "Tributação" },
  { id: "specs", label: "Ficha Técnica" },
  { id: "imagem", label: "Imagem" },
];

type Tab = (typeof TABS)[number]["id"];

interface ProductForm {
  name: string;
  sku: string;
  brand: string;
  model: string;
  category: string;
  storage: string;
  color: string;
  condition: string;
  price: string;
  previous_price: string;
  stock: string;
  image_url: string;
  is_active: boolean;
  codigo: string;
  fornecedor: string;
  specs_battery: string;
  specs_screen: string;
  specs_camera: string;
  specs_ram: string;
}

const EMPTY_FORM: ProductForm = {
  name: "",
  sku: "",
  brand: "",
  model: "",
  category: "",
  storage: "",
  color: "",
  condition: "novo",
  price: "",
  previous_price: "",
  stock: "0",
  image_url: "",
  is_active: true,
  codigo: "",
  fornecedor: "",
  specs_battery: "",
  specs_screen: "",
  specs_camera: "",
  specs_ram: "",
};

function InputField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  disabled = false,
  required = false,
  helpText,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  disabled?: boolean;
  required?: boolean;
  helpText?: string;
}) {
  return (
    <div>
      <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
        {label}
        {required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className="w-full bg-white/[0.05] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/40 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
      />
      {helpText && <p className="text-[10px] text-gray-600 mt-1">{helpText}</p>}
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  required?: boolean;
}) {
  return (
    <div>
      <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
        {label}
        {required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-white/[0.05] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/40 transition-all"
      >
        <option value="">Selecione</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function AdminProductEditPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params.id as string;
  const isNew = productId === "novo";

  const [form, setForm] = useState<ProductForm>(EMPTY_FORM);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<Tab>("geral");
  const [notFound, setNotFound] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  useEffect(() => {
    if (isNew) return;
    loadProduct();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  async function loadProduct() {
    setLoading(true);
    const { data, error: err } = await supabase
      .from("products")
      .select("*")
      .eq("id", productId)
      .single();

    if (err || !data) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    const specs = (data.specs ?? {}) as Record<string, string>;
    setForm({
      name: data.name ?? "",
      sku: data.sku ?? "",
      brand: data.brand ?? "",
      model: data.model ?? "",
      category: data.category ?? "",
      storage: data.storage ?? "",
      color: data.color ?? "",
      condition: data.condition ?? "novo",
      price: data.price != null ? String(data.price) : "",
      previous_price: data.previous_price != null ? String(data.previous_price) : "",
      stock: data.stock != null ? String(data.stock) : "0",
      image_url: data.image_url ?? "",
      is_active: data.is_active ?? true,
      codigo: (data as Record<string, unknown>).codigo as string ?? "",
      fornecedor: (data as Record<string, unknown>).fornecedor as string ?? "",
      specs_battery: specs.battery ?? "",
      specs_screen: specs.screen ?? "",
      specs_camera: specs.camera ?? "",
      specs_ram: specs.ram ?? "",
    });
    setLoading(false);
  }

  function updateField<K extends keyof ProductForm>(key: K, value: ProductForm[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  async function handleSave() {
    setError("");
    if (!form.name.trim()) return setError("Nome do produto é obrigatório");
    if (!form.sku.trim()) return setError("SKU é obrigatório");
    if (!form.brand.trim()) return setError("Marca é obrigatória");
    if (!form.model.trim()) return setError("Modelo é obrigatório");
    if (!form.price || isNaN(Number(form.price))) return setError("Preço de venda é obrigatório");

    setSaving(true);

    const specs: Record<string, string> = {};
    if (form.specs_battery) specs.battery = form.specs_battery;
    if (form.specs_screen) specs.screen = form.specs_screen;
    if (form.specs_camera) specs.camera = form.specs_camera;
    if (form.specs_ram) specs.ram = form.specs_ram;

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      brand: form.brand.trim(),
      model: form.model.trim(),
      category: form.category.trim() || "smartphone",
      storage: form.storage.trim() || null,
      color: form.color.trim() || null,
      condition: form.condition || "novo",
      price: Number(form.price),
      previous_price: form.previous_price ? Number(form.previous_price) : null,
      stock: parseInt(form.stock) || 0,
      image_url: form.image_url.trim() || null,
      is_active: form.is_active,
      codigo: form.codigo.trim() || null,
      fornecedor: form.fornecedor.trim() || null,
      specs: Object.keys(specs).length > 0 ? specs : null,
      updated_at: new Date().toISOString(),
    };

    try {
      if (isNew) {
        const { data, error: insertErr } = await supabase
          .from("products")
          .insert(payload)
          .select("id")
          .single();

        if (insertErr) throw new Error(insertErr.message);
        router.push(`/admin/produtos/${data.id}`);
      } else {
        const { error: updateErr } = await supabase
          .from("products")
          .update(payload)
          .eq("id", productId);

        if (updateErr) throw new Error(updateErr.message);
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Tem certeza que deseja excluir este produto? Esta ação não pode ser desfeita.")) return;
    setDeleting(true);
    const { error: err } = await supabase.from("products").delete().eq("id", productId);
    if (err) {
      setError(err.message);
      setDeleting(false);
      return;
    }
    router.push("/admin/produtos");
  }

  async function handleImageUpload(file: File) {
    setUploadError("");

    // Determine the target filename from the existing image_url
    const targetFilename = extractStorageFilename(form.image_url);
    if (!targetFilename) {
      setUploadError("Este produto não tem um link de imagem definido. Preencha a URL primeiro com o nome esperado (ex: SamsungS25Prata.png).");
      return;
    }

    // Extract just the name (without extension) and use the uploaded file's extension
    const dotIdx = targetFilename.lastIndexOf(".");
    const baseName = dotIdx !== -1 ? targetFilename.slice(0, dotIdx) : targetFilename;
    const uploadExt = file.name.split(".").pop()?.toLowerCase() || "png";
    const finalFilename = `${baseName}.${uploadExt}`;

    setUploading(true);

    try {
      // Upload via API route (uses service_role to bypass RLS)
      const body = new FormData();
      body.append("file", file);
      body.append("filename", finalFilename);
      if (targetFilename !== finalFilename) {
        body.append("oldFilename", targetFilename);
      }

      const res = await fetch("/api/admin/product-image", {
        method: "POST",
        body,
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Erro ao enviar imagem");

      // Update the image_url in the form
      const newUrl = json.url as string;
      updateField("image_url", newUrl);

      // Also update immediately in the database
      if (!isNew) {
        await supabase
          .from("products")
          .update({ image_url: newUrl, updated_at: new Date().toISOString() })
          .eq("id", productId);
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Erro ao enviar imagem");
    } finally {
      setUploading(false);
    }
  }

  async function handleRemoveImage() {
    if (!confirm("Remover a imagem do produto?")) return;

    const filename = extractStorageFilename(form.image_url);
    if (filename) {
      await fetch("/api/admin/product-image", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename }),
      });
    }

    updateField("image_url", "");
    if (!isNew) {
      await supabase
        .from("products")
        .update({ image_url: null, updated_at: new Date().toISOString() })
        .eq("id", productId);
    }
  }

  if (loading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-8 w-48 bg-white/[0.05] rounded-lg" />
        <div className="h-12 bg-white/[0.03] rounded-xl" />
        <div className="grid grid-cols-2 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-20 bg-white/[0.03] rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="text-center py-20">
        <Package className="w-12 h-12 text-gray-700 mx-auto mb-3" />
        <p className="text-gray-400 text-sm mb-4">Produto não encontrado</p>
        <Link href="/admin/produtos" className="text-blue-400 text-sm hover:underline">
          Voltar para produtos
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/admin/produtos"
          className="p-2 rounded-lg hover:bg-white/[0.05] text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1">
          <h1 className="text-xl font-bold">{isNew ? "Novo Produto" : "Editar Produto"}</h1>
          {!isNew && <p className="text-xs text-gray-500 mt-0.5">ID: {productId.slice(0, 8)}</p>}
        </div>
        <div className="flex items-center gap-2">
          {!isNew && (
            <button
              onClick={() => updateField("is_active", !form.is_active)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors",
                form.is_active
                  ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                  : "bg-red-500/10 border-red-500/20 text-red-400"
              )}
            >
              {form.is_active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              {form.is_active ? "Ativo" : "Inativo"}
            </button>
          )}
          <button
            onClick={handleSave}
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
            {saving ? "Salvando..." : saved ? "Salvo!" : "Salvar"}
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400"
        >
          {error}
        </motion.div>
      )}

      {/* Product image preview + name */}
      <div className="flex items-center gap-4 mb-6 p-4 bg-white/[0.03] rounded-xl border border-white/[0.06]">
        <div className="w-16 h-16 rounded-xl bg-white/[0.05] flex-shrink-0 overflow-hidden flex items-center justify-center">
          {form.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={form.image_url} alt="" className="w-16 h-16 object-contain" />
          ) : (
            <Package className="w-6 h-6 text-gray-600" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-base font-semibold text-white truncate">
            {form.name || "Nome do produto"}
          </p>
          <p className="text-xs text-gray-500">
            {form.sku || "SKU"} · {form.brand || "Marca"} · {form.model || "Modelo"}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 p-1 bg-white/[0.03] rounded-xl border border-white/[0.06] overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "flex-1 min-w-[100px] px-4 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap",
              tab === t.id
                ? "bg-blue-500/15 text-blue-400 border border-blue-500/20"
                : "text-gray-500 hover:text-gray-300 hover:bg-white/[0.03]"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <motion.div
        key={tab}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="bg-white/[0.03] rounded-xl border border-white/[0.06] p-6"
      >
        {tab === "geral" && (
          <div className="space-y-5">
            <InputField
              label="Nome do produto"
              value={form.name}
              onChange={(v) => updateField("name", v)}
              placeholder="Ex: iPhone 15 Pro Max 256GB Preto"
              required
              helpText="Nome completo como aparecerá no catálogo"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label="SKU (Código)"
                value={form.sku}
                onChange={(v) => updateField("sku", v)}
                placeholder="Ex: IP15PM256BK"
                required
              />
              <InputField
                label="Código Fornecedor"
                value={form.codigo}
                onChange={(v) => updateField("codigo", v)}
                placeholder="Ex: RECTCDS1970"
                helpText="Código de referência do fornecedor"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <SelectField
                label="Marca"
                value={form.brand}
                onChange={(v) => updateField("brand", v)}
                options={BRAND_OPTIONS.map((b) => ({ value: b, label: b }))}
                required
              />
              <InputField
                label="Modelo"
                value={form.model}
                onChange={(v) => updateField("model", v)}
                placeholder="Ex: iPhone 15 Pro Max"
                required
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <InputField
                label="Categoria"
                value={form.category}
                onChange={(v) => updateField("category", v)}
                placeholder="Ex: smartphone"
              />
              <InputField
                label="Armazenamento"
                value={form.storage}
                onChange={(v) => updateField("storage", v)}
                placeholder="Ex: 256GB"
              />
              <InputField
                label="Cor"
                value={form.color}
                onChange={(v) => updateField("color", v)}
                placeholder="Ex: Preto"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <SelectField
                label="Condição"
                value={form.condition}
                onChange={(v) => updateField("condition", v)}
                options={CONDITION_OPTIONS}
                required
              />
              <InputField
                label="Fornecedor"
                value={form.fornecedor}
                onChange={(v) => updateField("fornecedor", v)}
                placeholder="Ex: Distribuidora XYZ"
              />
            </div>
          </div>
        )}

        {tab === "precos" && (
          <div className="space-y-5">
            <div className="p-4 bg-blue-500/5 border border-blue-500/10 rounded-xl">
              <p className="text-xs text-blue-400 font-medium">
                O preço de venda é o valor final exibido no catálogo para o cliente.
                O preço de custo é o valor do fornecedor (para controle interno).
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                  Preço de Venda (R$) <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-gray-500">R$</span>
                  <input
                    type="number"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => updateField("price", e.target.value)}
                    placeholder="0,00"
                    className="w-full bg-white/[0.05] border border-white/[0.08] rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/40 transition-all"
                  />
                </div>
                <p className="text-[10px] text-gray-600 mt-1">Valor final para o cliente</p>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                  Preço de Custo (R$)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-gray-500">R$</span>
                  <input
                    type="number"
                    step="0.01"
                    value={form.previous_price}
                    onChange={(e) => updateField("previous_price", e.target.value)}
                    placeholder="0,00"
                    className="w-full bg-white/[0.05] border border-white/[0.08] rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/40 transition-all"
                  />
                </div>
                <p className="text-[10px] text-gray-600 mt-1">Preço do fornecedor (controle interno)</p>
              </div>
            </div>

            {form.price && form.previous_price && Number(form.previous_price) > 0 && (
              <div className="p-4 bg-white/[0.03] rounded-xl border border-white/[0.06]">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Margem de lucro</span>
                  <span className={cn(
                    "font-bold",
                    Number(form.price) > Number(form.previous_price) ? "text-emerald-400" : "text-red-400"
                  )}>
                    {(((Number(form.price) - Number(form.previous_price)) / Number(form.previous_price)) * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm mt-2">
                  <span className="text-gray-400">Lucro por unidade</span>
                  <span className={cn(
                    "font-bold",
                    Number(form.price) > Number(form.previous_price) ? "text-emerald-400" : "text-red-400"
                  )}>
                    R$ {(Number(form.price) - Number(form.previous_price)).toFixed(2)}
                  </span>
                </div>
              </div>
            )}

            <InputField
              label="Estoque"
              value={form.stock}
              onChange={(v) => updateField("stock", v)}
              type="number"
              placeholder="0"
              helpText="Quantidade disponível para venda"
            />
          </div>
        )}

        {tab === "tributacao" && (
          <TributacaoTab
            productId={productId}
            isNew={isNew}
            onPriceSaved={(price) => updateField("price", String(price))}
          />
        )}

        {tab === "specs" && (
          <div className="space-y-5">
            <p className="text-xs text-gray-500 mb-2">
              Informações técnicas exibidas na ficha do produto no catálogo.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label="Bateria"
                value={form.specs_battery}
                onChange={(v) => updateField("specs_battery", v)}
                placeholder="Ex: 4422 mAh"
              />
              <InputField
                label="Tela"
                value={form.specs_screen}
                onChange={(v) => updateField("specs_screen", v)}
                placeholder="Ex: 6.7'' Super Retina XDR"
              />
              <InputField
                label="Câmera"
                value={form.specs_camera}
                onChange={(v) => updateField("specs_camera", v)}
                placeholder="Ex: 48MP + 12MP + 12MP"
              />
              <InputField
                label="RAM"
                value={form.specs_ram}
                onChange={(v) => updateField("specs_ram", v)}
                placeholder="Ex: 8GB"
              />
            </div>
          </div>
        )}

        {tab === "imagem" && (
          <div className="space-y-5">
            {/* Info box */}
            <div className="p-4 bg-blue-500/5 border border-blue-500/10 rounded-xl">
              <p className="text-xs text-blue-400 font-medium">
                A imagem será salva no Supabase Storage com o nome definido na URL do produto.
                Ex: se a URL é <code className="bg-blue-500/10 px-1 rounded">...product-images/SamsungS25Prata.png</code>, o arquivo será renomeado para <code className="bg-blue-500/10 px-1 rounded">SamsungS25Prata.png</code>.
              </p>
            </div>

            {/* Current URL (read-only display + manual edit) */}
            <InputField
              label="URL da Imagem (destino no Storage)"
              value={form.image_url}
              onChange={(v) => updateField("image_url", v)}
              placeholder="https://...supabase.co/storage/v1/object/public/product-images/NomeDoArquivo.png"
              helpText="O nome do arquivo na URL determina como a imagem será salva no bucket"
            />

            {/* Upload area */}
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                Enviar Imagem
              </label>
              <label
                className={cn(
                  "flex flex-col items-center justify-center gap-3 p-8 rounded-xl border-2 border-dashed transition-all cursor-pointer",
                  uploading
                    ? "border-blue-500/30 bg-blue-500/5"
                    : "border-white/[0.1] bg-white/[0.02] hover:border-blue-500/30 hover:bg-blue-500/5"
                )}
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
                    <p className="text-sm text-blue-400 font-medium">Enviando imagem...</p>
                  </>
                ) : (
                  <>
                    <Upload className="w-8 h-8 text-gray-500" />
                    <div className="text-center">
                      <p className="text-sm text-gray-300 font-medium">
                        Clique para selecionar ou arraste a imagem
                      </p>
                      <p className="text-xs text-gray-600 mt-1">
                        PNG, JPG ou WebP · Máx. 5MB
                      </p>
                    </div>
                  </>
                )}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  disabled={uploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleImageUpload(file);
                    e.target.value = "";
                  }}
                />
              </label>
              {!form.image_url && (
                <p className="text-[10px] text-amber-400 mt-2">
                  Defina a URL acima antes de enviar, para que o sistema saiba qual nome usar no arquivo.
                </p>
              )}
            </div>

            {/* Upload error */}
            {uploadError && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400"
              >
                {uploadError}
              </motion.div>
            )}

            {/* Preview */}
            {form.image_url ? (
              <div className="flex flex-col items-center p-6 bg-white/[0.02] rounded-xl border border-white/[0.06]">
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Pré-visualização</p>
                <p className="text-[10px] text-gray-600 mb-3 font-mono">
                  {extractStorageFilename(form.image_url) ?? "—"}
                </p>
                <div className="relative group">
                  <div className="w-48 h-48 rounded-xl bg-white/[0.03] overflow-hidden flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={form.image_url + "?t=" + Date.now()}
                      alt="Preview"
                      className="max-w-full max-h-full object-contain"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  </div>
                  <button
                    onClick={handleRemoveImage}
                    className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                    title="Remover imagem"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center py-12 text-gray-600">
                <ImageIcon className="w-10 h-10 mb-2" />
                <p className="text-sm">Nenhuma imagem configurada</p>
              </div>
            )}
          </div>
        )}
      </motion.div>

      {/* Bottom actions */}
      <div className="flex items-center justify-between mt-6 pt-6 border-t border-white/[0.06]">
        <div>
          {!isNew && (
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-colors disabled:opacity-50"
            >
              {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
              Excluir Produto
            </button>
          )}
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/admin/produtos"
            className="px-4 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:text-white hover:bg-white/[0.05] transition-colors"
          >
            Cancelar
          </Link>
          <button
            onClick={handleSave}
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
            {saving ? "Salvando..." : saved ? "Salvo!" : "Salvar"}
          </button>
        </div>
      </div>
    </div>
  );
}
