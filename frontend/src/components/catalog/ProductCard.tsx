"use client";

import { ShoppingCart } from "lucide-react";
import { Product } from "@/types/product";
import Badge from "@/components/shared/Badge";
import WhatsAppButton from "@/components/shared/WhatsAppButton";
import { useCartStore } from "@/store/cartStore";

interface ProductCardProps {
  product: Product;
  onClick?: () => void;
}

function formatBRL(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 });
}

export default function ProductCard({ product, onClick }: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem);
  const bestSupplier = product.suppliers.find((s) => s.isBestPrice) ?? product.suppliers[0];
  const isLowStock = bestSupplier && bestSupplier.stock <= 10;

  function handleAddToCart(e: React.MouseEvent) {
    e.stopPropagation();
    if (!bestSupplier) return;
    addItem({
      productId: product.id,
      productName: product.name,
      supplierId: bestSupplier.supplierId,
      supplierName: bestSupplier.supplierName,
      unitPrice: bestSupplier.price,
      quantity: 1,
      productImage: product.images[0],
    });
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => e.key === "Enter" && onClick?.()}
      className="bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-sm border border-slate-100 dark:border-slate-800 cursor-pointer active:scale-[0.99] transition-transform"
    >
      {/* Image */}
      <div className="relative aspect-square w-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center p-8">
        {product.images[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.images[0]}
            alt={product.name}
            className="h-full w-full object-contain mix-blend-multiply dark:mix-blend-normal"
          />
        ) : (
          <div className="w-full h-full bg-slate-200 dark:bg-slate-700 rounded-xl" />
        )}
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.isBestPriceBadge && <Badge variant="best-price" size="sm" />}
          {isLowStock && <Badge variant="low-stock" size="sm" />}
          {product.condition === "seminovo" && (
            <span className="bg-slate-800/80 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase">
              Seminovo
            </span>
          )}
        </div>
      </div>

      {/* Info */}
      <div className="p-4">
        <div className="flex justify-between items-start mb-1">
          <h3 className="text-slate-900 dark:text-slate-100 text-base font-bold leading-tight flex-1 pr-2">
            {product.model}
          </h3>
          <span className="text-brand-primary font-bold text-lg leading-tight whitespace-nowrap">
            {bestSupplier ? formatBRL(bestSupplier.price) : "—"}
          </span>
        </div>
        <p className="text-slate-500 dark:text-slate-400 text-xs mb-4">
          {product.storage} • {product.color} •{" "}
          {product.condition === "novo" ? "Novo Lacrado" : product.condition === "seminovo" ? "Seminovo" : "Recondicionado"}
        </p>

        <div className="flex gap-2">
          <button
            onClick={handleAddToCart}
            className="flex-1 bg-brand-primary hover:bg-brand-primary-hover text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            <ShoppingCart className="w-4 h-4" />
            <span className="text-sm">Adicionar</span>
          </button>
          <WhatsAppButton
            variant="icon"
            size="sm"
            produto={product.model}
            preco={bestSupplier?.price ?? 0}
            fornecedor={bestSupplier?.supplierName ?? ""}
          />
        </div>
      </div>
    </div>
  );
}
