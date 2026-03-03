"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  unitPrice?: number;
  showTotal?: boolean;
  className?: string;
  label?: string;
  disabled?: boolean;
}

function formatBRL(value: number) {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
  });
}

export default function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 999,
  unitPrice,
  showTotal = false,
  className,
  label = "Unidades",
  disabled = false,
}: QuantityStepperProps) {
  function decrement() {
    if (value > min) onChange(value - 1);
  }

  function increment() {
    if (value < max) onChange(value + 1);
  }

  function handleInput(e: React.ChangeEvent<HTMLInputElement>) {
    const parsed = parseInt(e.target.value, 10);
    if (!isNaN(parsed)) {
      onChange(Math.min(Math.max(parsed, min), max));
    }
  }

  const total = unitPrice ? unitPrice * value : undefined;

  return (
    <div className={cn("flex flex-col gap-3", disabled && "opacity-50 pointer-events-none", className)}>
      <div className="flex items-center justify-between bg-white rounded-xl border border-slate-200 p-3">
        {/* Decrement */}
        <button
          type="button"
          aria-label="Diminuir quantidade"
          onClick={decrement}
          disabled={value <= min}
          className="size-10 flex items-center justify-center rounded-lg bg-slate-100 text-slate-700 disabled:opacity-40 active:scale-95 transition-transform"
        >
          <Minus size={16} strokeWidth={2.5} />
        </button>

        {/* Value */}
        <div className="text-center">
          <input
            type="number"
            inputMode="numeric"
            min={min}
            max={max}
            value={value}
            onChange={handleInput}
            aria-label="Quantidade"
            className="w-16 text-center text-xl font-black text-slate-900 bg-transparent border-none focus:outline-none focus:ring-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wide">
            {label}
          </p>
        </div>

        {/* Increment */}
        <button
          type="button"
          aria-label="Aumentar quantidade"
          onClick={increment}
          disabled={value >= max}
          className="size-10 flex items-center justify-center rounded-lg bg-[#1B72C8] text-white disabled:opacity-40 active:scale-95 transition-transform shadow-lg shadow-[#1B72C8]/20"
        >
          <Plus size={16} strokeWidth={2.5} />
        </button>
      </div>

      {/* Total estimado */}
      {showTotal && total !== undefined && (
        <div className="flex items-center justify-between px-1">
          <span className="text-slate-500 text-sm font-medium">Total Estimado</span>
          <span className="text-slate-900 text-xl font-black">{formatBRL(total)}</span>
        </div>
      )}
    </div>
  );
}
