"use client";

import { ShoppingCart } from "lucide-react";
import { Product } from "@/types/product";
import Badge from "@/components/shared/Badge";
import { conditionLabel, isNovo } from "@/components/catalog/FilterBottomSheet";
import { useCartStore } from "@/store/cartStore";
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

  function handleAddToCart(e: React.MouseEvent) {
    e.stopPropagation();
    addItem(product.id, 1);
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

        <button
          onClick={handleAddToCart}
          className="w-full bg-brand-primary hover:bg-brand-primary-hover text-white font-bold py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95"
        >
          <ShoppingCart className="w-4 h-4" />
          <span className="text-sm">Adicionar</span>
        </button>
      </div>
    </div>
  );
}
