"use client";

import { X, BatteryCharging, Monitor, Camera, TrendingDown, ShoppingCart } from "lucide-react";
import { Product } from "@/types/product";
import QuantityStepper from "@/components/shared/QuantityStepper";
import WhatsAppButton from "@/components/shared/WhatsAppButton";
import { useCartStore } from "@/store/cartStore";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { fetchProductById, fetchProductRanking, type ProductRanking } from "@/services/products.service";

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
  const [ranking, setRanking] = useState<ProductRanking | null>(null);

  // Fetch enriched detail + ranking when the sheet opens
  useEffect(() => {
    if (!open || !product) {
      setDetail(null);
      setRanking(null);
      return;
    }
    setDetail(product); // show immediately with list data
    Promise.all([
      fetchProductById(product.id),
      fetchProductRanking(product.id),
    ])
      .then(([full, rank]) => {
        setDetail(full);
        setRanking(rank);
      })
      .catch(() => {/* keep list data on error */ });
  }, [open, product?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!open || !product) return null;

  const p = detail ?? product;
  const bestSupplier = p.suppliers.find((s) => s.isBestPrice) ?? p.suppliers[0];
  const totalEstimated = (bestSupplier?.price ?? 0) * qty;

  function handleAddToCart() {
    if (!bestSupplier) return;
    for (let i = 0; i < qty; i++) {
      addItem({
        productId: p.id,
        productName: p.name,
        supplierId: bestSupplier.supplierId,
        supplierName: bestSupplier.supplierName,
        unitPrice: bestSupplier.price,
        quantity: 1,
        productImage: p.images[0],
      });
    }
    onClose();
  }

  const specs = [
    { Icon: BatteryCharging, label: "Bateria", value: p.specs.battery },
    { Icon: Monitor, label: "Tela", value: p.specs.screen },
    { Icon: Camera, label: "Câmera", value: p.specs.camera },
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
          {/* Image gallery */}
          <div className="flex overflow-x-auto no-scrollbar snap-x snap-mandatory gap-3 px-4 py-4">
            {p.images.length > 0 ? p.images.map((img, i) => (
              <div
                key={i}
                className="min-w-[85%] snap-center aspect-square rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden flex items-center justify-center p-6"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img} alt={`${p.name} ${i + 1}`} className="w-full h-full object-contain" />
              </div>
            )) : (
              <div className="min-w-[85%] snap-center aspect-square rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 text-sm">
                Sem imagem
              </div>
            )}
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

          {/* Price ranking */}
          <div className="px-4 pt-4 pb-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">Ranking de Distribuidores</h3>
              <span className="text-brand-primary text-xs font-bold flex items-center gap-1">
                <TrendingDown className="w-3.5 h-3.5" />
                Melhor Preço
              </span>
            </div>

            <div className="space-y-3">
              {(ranking?.ranking ?? p.suppliers.map((s, i) => ({
                rank: i + 1,
                supplierProductId: s.supplierId,
                supplierId: s.supplierId,
                supplierName: s.supplierName,
                price: s.price,
                stock: s.stock,
                paymentConditions: s.paymentConditions,
                isBestPrice: s.isBestPrice ?? i === 0,
                diffFromAvg: 0,
                percentBelowAverage: 0,
              })))
                .map((sup, i) => (
                  <div
                    key={sup.supplierId}
                    className={cn(
                      "relative rounded-xl p-4 border",
                      i === 0
                        ? "bg-brand-primary/10 dark:bg-brand-primary/5 border-2 border-brand-primary"
                        : i >= 2
                          ? "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 opacity-75"
                          : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                    )}
                  >
                    {i === 0 && (
                      <div className="absolute -top-2.5 left-4 bg-brand-primary text-slate-900 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                        Melhor Preço
                      </div>
                    )}
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white text-sm">{sup.supplierName}</p>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span
                            className={cn(
                              "w-2 h-2 rounded-full",
                              sup.stock <= 10 ? "bg-amber-500" : "bg-brand-primary"
                            )}
                          />
                          <p className="text-slate-500 text-xs">
                            Estoque:{" "}
                            <span className="font-bold text-slate-700 dark:text-slate-300">{sup.stock} un</span>
                          </p>
                        </div>
                        {sup.percentBelowAverage > 0 && (
                          <p className="text-emerald-600 text-[10px] font-bold mt-1">
                            ↓ {sup.percentBelowAverage.toFixed(1)}% abaixo da média
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p
                          className={cn(
                            "font-black text-base",
                            i === 0 ? "text-slate-900 dark:text-white" : "text-slate-700 dark:text-slate-300"
                          )}
                        >
                          {formatBRL(sup.price)}
                        </p>
                        <p className="text-slate-400 text-[10px]">{sup.paymentConditions}</p>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Quantity */}
          <div className="px-4 py-6 border-t border-slate-100 dark:border-slate-800 mt-4">
            <h3 className="font-bold mb-4 text-slate-900 dark:text-white">Quantidade para Pedido</h3>
            <QuantityStepper value={qty} onChange={setQty} min={1} max={bestSupplier?.stock ?? 99} />
          </div>
        </div>

        {/* Sticky footer */}
        <div className="absolute bottom-0 inset-x-0 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 p-4 pb-8 shadow-[0_-10px_20px_rgba(0,0,0,0.06)] flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-slate-500 text-sm font-medium">Total Estimado</span>
            <span className="text-slate-900 dark:text-white text-xl font-black">{formatBRL(totalEstimated)}</span>
          </div>
          <WhatsAppButton
            variant="full"
            size="md"
            produto={p.model}
            preco={bestSupplier?.price ?? 0}
            fornecedor={bestSupplier?.supplierName ?? ""}
            quantidade={qty}
            label="Fechar Pedido via WhatsApp"
          />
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

