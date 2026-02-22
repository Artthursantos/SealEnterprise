import { TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface PriceTagProps {
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
  /** Show supplier name below the price */
  supplierName?: string;
}

function formatBRL(value: number) {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

const priceSize = {
  sm: "text-base font-bold",
  md: "text-xl font-bold",
  lg: "text-2xl font-black",
} as const;

export default function PriceTag({
  price,
  originalPrice,
  discountPercent,
  size = "md",
  className,
  supplierName,
}: PriceTagProps) {
  const computedDiscount =
    discountPercent ??
    (originalPrice && originalPrice > price
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : undefined);

  return (
    <div className={cn("flex flex-col gap-0.5", className)}>
      <div className="flex items-baseline gap-2 flex-wrap">
        {/* Main price — teal */}
        <span className={cn("text-[#00C298] leading-none", priceSize[size])}>
          {formatBRL(price)}
        </span>

        {/* Original / avg price — crossed out */}
        {originalPrice && originalPrice > price && (
          <span className="text-slate-400 line-through text-sm leading-none">
            {formatBRL(originalPrice)}
          </span>
        )}

        {/* Discount badge */}
        {computedDiscount && computedDiscount > 0 && (
          <span className="inline-flex items-center gap-0.5 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-600">
            <TrendingDown size={10} strokeWidth={2.5} />
            {computedDiscount}% abaixo
          </span>
        )}
      </div>

      {supplierName && (
        <span className="text-xs text-slate-400 font-medium">{supplierName}</span>
      )}
    </div>
  );
}
