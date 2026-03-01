"use client";

import { Search, SlidersHorizontal } from "lucide-react";

interface SearchBarProps {
  value: string;
  onChange: (v: string) => void;
  onFilterClick: () => void;
  filterCount?: number;
}

export default function SearchBar({
  value,
  onChange,
  onFilterClick,
  filterCount = 0,
}: SearchBarProps) {
  return (
    <div className="flex gap-2 px-4 pb-3">
      <label className="flex flex-1 h-11 bg-slate-100 dark:bg-slate-800 rounded-xl items-center px-3 gap-2 border border-transparent focus-within:border-brand-primary/30 transition-all">
        <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Buscar iPhones, Samsung..."
          className="bg-transparent border-none focus:ring-0 text-sm w-full placeholder:text-slate-400 outline-none"
        />
      </label>
      <button
        onClick={onFilterClick}
        className="relative w-11 h-11 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-400 active:scale-95 transition-transform md:hidden"
      >
        <SlidersHorizontal className="w-4 h-4" />
        {filterCount > 0 && (
          <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-brand-primary text-white text-[9px] font-black flex items-center justify-center rounded-full">
            {filterCount}
          </span>
        )}
      </button>
    </div>
  );
}
