"use client";

import { X, BatteryCharging, Monitor, Camera, ShoppingCart, Award, Shield, BadgeCheck, Smartphone } from "lucide-react";
import { Product } from "@/types/product";
import { conditionLabel } from "@/components/catalog/FilterBottomSheet";
import { cn } from "@/lib/utils";
import QuantityStepper from "@/components/shared/QuantityStepper";
import { useCartStore } from "@/store/cartStore";
import { useState, useEffect } from "react";
import { fetchProductById } from "@/services/products.service";
import { createOrder } from "@/services/orders.service";

// WhatsApp SVG
function WhatsAppIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

interface ProductDetailSheetProps {
  product: Product | null;
  open: boolean;
  onClose: () => void;
}

function formatBRL(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default function ProductDetailSheet({ product, open, onClose }: ProductDetailSheetProps) {
  const [qty, setQty] = useState(1);
  const addItem = useCartStore((s) => s.addItem);
  const [detail, setDetail] = useState<Product | null>(null);
  const [ordering, setOrdering] = useState(false);
  const [imgSheetError, setImgSheetError] = useState(false);

  // Fetch enriched detail when the sheet opens
  useEffect(() => {
    if (!open || !product) {
      setDetail(null);
      setImgSheetError(false);
      return;
    }
    setDetail(product); // show immediately with list data
    setImgSheetError(false);
    fetchProductById(product.id)
      .then((full) => { if (full) setDetail(full); })
      .catch(() => {/* keep list data on error */ });
  }, [open, product?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!open || !product) return null;

  const p = detail ?? product;
  const totalEstimated = p.price * qty;

  function handleAddToCart() {
    addItem(p.id, qty);
    onClose();
  }

  async function handleBuyNow() {
    setOrdering(true);
    try {
      const { waUrl } = await createOrder({
        items: [{
          productId: p.id,
          productName: p.name,
          quantity: qty,
          unitPrice: p.price,
          sku: p.sku,
        }],
      });
      window.open(waUrl, "_blank");
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro ao criar pedido";
      alert(msg);
    } finally {
      setOrdering(false);
    }
  }

  const specs = [
    { Icon: BatteryCharging, label: "Bateria", value: p.specs?.battery },
    { Icon: Monitor, label: "Tela", value: p.specs?.screen },
    { Icon: Camera, label: "Câmera", value: p.specs?.camera },
  ].filter((s) => s.value);

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      <div className="relative w-full max-w-md mx-auto bg-white dark:bg-slate-900 rounded-t-3xl overflow-hidden flex flex-col max-h-[92dvh] md:w-[480px] md:max-w-none md:mx-0 md:h-screen md:max-h-none md:rounded-r-none md:rounded-t-none md:rounded-l-3xl">
        {/* Handle */}
        <div className="flex h-5 w-full items-center justify-center pt-3">
          <div className="h-1.5 w-12 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800">
          <button onClick={onClose} className="p-1">
            <X className="w-5 h-5 text-slate-600" />
          </button>
          <div className="flex flex-col items-center">
            <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
              {p.model}
            </h2>
            <span className="text-xs text-slate-400">{p.sku}</span>
          </div>
          <div className="w-7" />
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto pb-48 no-scrollbar">
          {/* Image */}
          <div className="flex overflow-x-auto no-scrollbar snap-x snap-mandatory gap-3 px-4 py-4">
            <div className="min-w-[85%] snap-center aspect-square rounded-xl bg-white dark:bg-slate-800 overflow-hidden flex items-center justify-center p-6">
              {p.imageUrl && !imgSheetError ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.imageUrl} alt={p.name} onError={() => setImgSheetError(true)} className="w-full h-full object-contain" />
              ) : (
                <div className="w-full h-full flex items-center justify-center opacity-20">
                  <Smartphone className="w-16 h-16 text-slate-400" />
                </div>
              )}
            </div>
          </div>

          {/* Condition badge */}
          <div className="px-4 pb-3">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full",
                p.condition === "novo"
                  ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400"
                  : p.condition === "seminovo_ouro"
                    ? "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400"
                    : p.condition === "seminovo_bat70"
                      ? "bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
              )}
            >
              <span className={cn(
                "w-2 h-2 rounded-full",
                p.condition === "novo"
                  ? "bg-emerald-500"
                  : p.condition === "seminovo_ouro"
                    ? "bg-amber-400"
                    : p.condition === "seminovo_bat70"
                      ? "bg-orange-500"
                      : "bg-slate-400"
              )} />
              {conditionLabel(p.condition)}
            </span>
          </div>

          {/* Specs grid */}
          {specs.length > 0 && (
            <div className="grid grid-cols-3 gap-3 px-4 pb-4">
              {specs.map(({ Icon, label, value }) => (
                <div
                  key={label}
                  className="bg-white dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800 flex flex-col items-center text-center"
                >
                  <Icon className="w-5 h-5 text-brand-primary mb-1" />
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">{label}</span>
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 mt-0.5">{value}</span>
                </div>
              ))}
            </div>
          )}

          {/* Quality Standards */}
          {p.condition !== "novo" && (
            <div className="px-4 pb-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Padrões de Qualidade</h3>
              <div className="grid grid-cols-3 gap-3">
                {/* Category */}
                <div className={cn(
                  "p-3 rounded-xl border flex flex-col items-center text-center",
                  p.condition === "seminovo_ouro"
                    ? "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800"
                    : p.condition === "seminovo_prata"
                      ? "bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700"
                      : "bg-orange-50 dark:bg-orange-950/30 border-orange-200 dark:border-orange-800"
                )}>
                  <Award className={cn(
                    "w-5 h-5 mb-1",
                    p.condition === "seminovo_ouro"
                      ? "text-amber-500"
                      : p.condition === "seminovo_prata"
                        ? "text-slate-400"
                        : "text-orange-500"
                  )} />
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Categoria</span>
                  <span className={cn(
                    "text-xs font-bold mt-0.5",
                    p.condition === "seminovo_ouro"
                      ? "text-amber-600 dark:text-amber-400"
                      : p.condition === "seminovo_prata"
                        ? "text-slate-600 dark:text-slate-300"
                        : "text-orange-600 dark:text-orange-400"
                  )}>
                    {p.condition === "seminovo_ouro" ? "Ouro" : p.condition === "seminovo_prata" ? "Prata" : "Bat 70%"}
                  </span>
                </div>

                {/* Warranty */}
                <div className="bg-emerald-50 dark:bg-emerald-950/30 p-3 rounded-xl border border-emerald-200 dark:border-emerald-800 flex flex-col items-center text-center">
                  <Shield className="w-5 h-5 text-emerald-500 mb-1" />
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Garantia</span>
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">3 meses</span>
                </div>

                {/* Originality */}
                <div className="bg-blue-50 dark:bg-blue-950/30 p-3 rounded-xl border border-blue-200 dark:border-blue-800 flex flex-col items-center text-center">
                  <BadgeCheck className="w-5 h-5 text-blue-500 mb-1" />
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Origem</span>
                  <span className="text-xs font-bold text-blue-600 dark:text-blue-400 mt-0.5">100% Original</span>
                </div>
              </div>

              {/* Extra info for condition */}
              <div className="mt-2.5 px-1">
                {p.condition === "seminovo_ouro" && (
                  <p className="text-[11px] text-amber-600/80 dark:text-amber-400/80">
                    ✦ Praticamente sem marcas de uso, estética excelente. Bateria acima de 80%.
                  </p>
                )}
                {p.condition === "seminovo_prata" && (
                  <p className="text-[11px] text-slate-500">
                    ✦ Algumas marcas de uso visíveis, totalmente funcional. Bateria acima de 80%.
                  </p>
                )}
                {p.condition === "seminovo_bat70" && (
                  <p className="text-[11px] text-orange-600/80 dark:text-orange-400/80">
                    Bateria a partir de 70%. Caso haja troca da bateria, a garantia é automaticamente perdida.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Quality banner for new products */}
          {p.condition === "novo" && (
            <div className="px-4 pb-4">
              <div className="bg-emerald-50 dark:bg-emerald-950/30 rounded-xl border border-emerald-200 dark:border-emerald-800 p-3 flex items-center gap-3">
                <BadgeCheck className="w-6 h-6 text-emerald-500 flex-shrink-0" />
                <div>
                  <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 block">Produto Novo Lacrado</span>
                  <span className="text-[11px] text-emerald-600/80 dark:text-emerald-400/70">100% original com garantia de fábrica</span>
                </div>
              </div>
            </div>
          )}

          {/* Price */}
          <div className="px-4 pt-4 pb-2">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">Preço</h3>
              <div className="text-right">
                {p.previousPrice != null && p.previousPrice > p.price && (
                  <div className="flex items-center justify-end gap-2 mb-0.5">
                    <span className="text-slate-400 text-sm line-through">
                      {p.previousPrice.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                    </span>
                    <span className="bg-emerald-500/10 text-emerald-600 text-[11px] font-bold px-2 py-0.5 rounded-lg">
                      -{Math.round(((p.previousPrice - p.price) / p.previousPrice) * 100)}%
                    </span>
                  </div>
                )}
                <span className={cn(
                  "text-2xl font-black",
                  p.previousPrice != null && p.previousPrice > p.price ? "text-emerald-600" : "text-brand-primary"
                )}>
                  {p.price.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                </span>
              </div>
            </div>
            {p.stock <= 10 && p.stock > 0 && (
              <p className="text-amber-600 text-xs font-bold mt-1">⚠ Apenas {p.stock} em estoque</p>
            )}
          </div>

          {/* Quantity */}
          <div className="px-4 py-6 border-t border-slate-100 dark:border-slate-800 mt-4">
            <h3 className="font-bold mb-4 text-slate-900 dark:text-white">Quantidade</h3>
            <QuantityStepper value={qty} onChange={setQty} min={1} max={p.stock > 0 ? p.stock : 99} />
          </div>
        </div>

        {/* Sticky footer */}
        <div className="absolute bottom-0 inset-x-0 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-[0_-10px_20px_rgba(0,0,0,0.06)] flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-slate-500 text-sm font-medium">Total Estimado</span>
            <span className="text-slate-900 dark:text-white text-xl font-black">{formatBRL(totalEstimated)}</span>
          </div>
          <button
            onClick={handleBuyNow}
            disabled={ordering}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] text-white py-3.5 font-bold text-sm hover:bg-[#20bd59] active:scale-[0.98] transition-all disabled:opacity-60"
          >
            <WhatsAppIcon />
            {ordering ? "Gerando pedido..." : "Fechar Pedido via WhatsApp"}
          </button>
          <button
            onClick={handleAddToCart}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-primary/10 text-brand-primary py-3 font-bold text-sm hover:bg-brand-primary/20 transition-all active:scale-[0.98]"
          >
            <ShoppingCart className="w-4 h-4" />
            Adicionar ao Carrinho
          </button>
        </div>
      </div>
    </div>
  );
}

