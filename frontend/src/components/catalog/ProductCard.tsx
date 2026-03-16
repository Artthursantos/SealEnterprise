"use client";

import { ShoppingCart } from "lucide-react";
import { Product } from "@/types/product";
import Badge from "@/components/shared/Badge";
import { conditionLabel, isNovo } from "@/components/catalog/FilterBottomSheet";
import { useCartStore } from "@/store/cartStore";
import { createOrder } from "@/services/orders.service";
import { useState } from "react";

import { cn } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  onClick?: () => void;
}

function formatBRL(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 });
}

export default function ProductCard({ product, onClick }: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem);
  const isLowStock = product.stock > 0 && product.stock <= 10;
  const [ordering, setOrdering] = useState(false);

  function handleAddToCart(e: React.MouseEvent) {
    e.stopPropagation();
    addItem(product.id, 1);
  }

  async function handleBuyNow(e: React.MouseEvent) {
    e.stopPropagation();
    setOrdering(true);
    try {
      const { waUrl } = await createOrder({
        items: [{
          productId: product.id,
          productName: product.name,
          quantity: 1,
          unitPrice: product.price,
          sku: product.sku,
        }],
      });
      window.open(waUrl, "_blank");
    } catch {
      // silently fall back to simple WhatsApp link
      const phone = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";
      window.open(`https://wa.me/${phone}`, "_blank");
    } finally {
      setOrdering(false);
    }
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => e.key === "Enter" && onClick?.()}
      className="bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-sm border border-slate-100 dark:border-slate-800 cursor-pointer active:scale-[0.99] transition-transform flex flex-col h-full"
    >
      {/* Image — stretches to fill remaining space */}
      <div className="relative flex-1 min-h-0 w-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center p-6">
        {product.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.imageUrl}
            alt={product.name}
            className="max-h-full max-w-full object-contain mix-blend-multiply dark:mix-blend-normal"
          />
        ) : (
          <div className="w-full h-full bg-slate-200 dark:bg-slate-700 rounded-xl" />
        )}
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {isLowStock && <Badge variant="low-stock" size="sm" />}
          <span
            className={cn(
              "text-[10px] font-bold px-2 py-0.5 rounded uppercase",
              isNovo(product.condition)
                ? "bg-emerald-500/90 text-white"
                : product.condition === "seminovo_bat70"
                  ? "bg-orange-500/90 text-white"
                  : "bg-amber-500/90 text-white"
            )}
          >
            {isNovo(product.condition) ? "Novo" : product.condition === "seminovo_bat70" ? "BAT 70%" : "Seminovo"}
          </span>
        </div>
      </div>

      {/* Info + Buttons — fixed height block at bottom */}
      <div className="p-3 flex-shrink-0 border-t border-slate-100 dark:border-slate-800">
        <div className="flex justify-between items-start mb-0.5">
          <h3 className="text-slate-900 dark:text-slate-100 text-sm font-bold leading-tight flex-1 pr-2 line-clamp-1">
            {product.model}
          </h3>
          <span className="text-brand-primary font-bold text-sm leading-tight whitespace-nowrap">
            {product.price > 0 ? formatBRL(product.price) : "—"}
          </span>
        </div>
        <p className="text-slate-500 dark:text-slate-400 text-[11px] mb-2.5 line-clamp-1">
          {product.storage} • {product.color} • {conditionLabel(product.condition)}
        </p>

        <div className="flex gap-2">
          <button
            onClick={handleAddToCart}
            className="flex-1 bg-brand-primary hover:bg-brand-primary-hover text-white font-bold py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            <ShoppingCart className="w-4 h-4" />
            <span className="text-sm">Adicionar</span>
          </button>
          <button
            onClick={handleBuyNow}
            disabled={ordering}
            aria-label={`Comprar ${product.model} via WhatsApp`}
            className="size-10 flex items-center justify-center rounded-xl bg-[#25D366] hover:bg-[#20bd59] text-white transition-all active:scale-95 disabled:opacity-60 flex-shrink-0"
          >
            {ordering ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width={18} height={18} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
