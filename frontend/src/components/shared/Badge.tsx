import { cva, type VariantProps } from "class-variance-authority";
import { Star, Package, Truck, Clock, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider",
  {
    variants: {
      variant: {
        "best-price":
          "bg-amber-100 text-amber-700 border border-amber-200",
        "low-stock":
          "bg-red-50 text-red-600 border border-red-100",
        "in-transit":
          "bg-[#00C298]/10 text-[#00C298] border border-[#00C298]/20",
        waiting:
          "bg-amber-50 text-amber-600 border border-amber-100",
        delivered:
          "bg-emerald-50 text-emerald-600 border border-emerald-100",
        discount:
          "bg-emerald-50 text-emerald-600 border border-emerald-100",
      },
      size: {
        sm: "px-2 py-0.5 text-[9px]",
        md: "px-2.5 py-1 text-[10px]",
        lg: "px-3 py-1.5 text-xs",
      },
    },
    defaultVariants: {
      variant: "best-price",
      size: "md",
    },
  }
);

const ICONS = {
  "best-price": Star,
  "low-stock": Package,
  "in-transit": Truck,
  waiting: Clock,
  delivered: CheckCircle,
  discount: null,
} as const;

const LABELS = {
  "best-price": "Melhor Preço",
  "low-stock": "Estoque Baixo",
  "in-transit": "Em Trânsito",
  waiting: "Aguardando",
  delivered: "Entregue",
  discount: null,
} as const;

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
  VariantProps<typeof badgeVariants> {
  label?: string;
  hideIcon?: boolean;
}

export default function Badge({
  variant = "best-price",
  size,
  label,
  hideIcon = false,
  className,
  ...props
}: BadgeProps) {
  const Icon = variant ? ICONS[variant] : null;
  const defaultLabel = variant ? LABELS[variant] : "";
  const displayLabel = label ?? defaultLabel;

  return (
    <span
      className={cn(badgeVariants({ variant, size }), className)}
      {...props}
    >
      {!hideIcon && Icon && (
        <Icon
          className="shrink-0"
          size={10}
          strokeWidth={2.5}
          fill={variant === "best-price" ? "currentColor" : "none"}
        />
      )}
      {displayLabel}
    </span>
  );
}

export { badgeVariants };

