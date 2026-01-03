"use client";

import { useState, useEffect, useRef } from "react";
import { Search, Filter, SlidersHorizontal, ChevronDown, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// --- STYLING CONSTANTS (Sama dengan PlantToolbar) ---
const BASE_CLASS = "relative w-full rounded-2xl border border-stone-200 bg-white transition-all text-sm font-sans";
const INPUT_CLASS = `${BASE_CLASS} py-3 px-4 outline-none focus:border-green-600 focus:ring-4 focus:ring-green-800/5 text-stone-700 placeholder:text-stone-400`;
const SELECT_TRIGGER_CLASS = `${BASE_CLASS} flex items-center justify-between py-3 px-4 cursor-pointer hover:bg-stone-50 hover:border-green-600/30 active:scale-[0.98]`;

type Category = {
  id: string;
  name: string;
  slug: string;
};

interface KebunFilterProps {
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  activeCategory: string;
  setActiveCategory: (val: string) => void;
  sortOrder: "asc" | "desc";
  setSortOrder: (val: "asc" | "desc") => void;
  categories: Category[];
}

export default function KebunFilter({
  searchQuery,
  setSearchQuery,
  activeCategory,
  setActiveCategory,
  sortOrder,
  setSortOrder,
  categories,
}: KebunFilterProps) {
  
  // Mapping Sort untuk FancySelect
  const sortOptions = [
    { value: "asc", label: "Nama A-Z" },
    { value: "desc", label: "Nama Z-A" },
  ];

  // Mapping Category untuk FancySelect
  const categoryOptions = [
    { value: "Semua", label: "Semua Kategori" },
    ...categories.map((c) => ({ value: c.name, label: c.name }))
  ];

  return (
    <section className="sticky top-20 z-30 px-6 mb-8">
      <div className="mx-auto max-w-6xl">
        {/* DESKTOP: Flexbox (Search melar, Filter/Sort width fix) 
            MOBILE: Grid 2 Kolom 
        */}
        <div className="grid grid-cols-2 gap-3 md:flex md:items-center md:w-full bg-white/80 backdrop-blur-md p-2 rounded-3xl border border-stone-200/50 shadow-sm">
          
          {/* 1. SEARCH: flex-1 (Melar Maksimal) */}
          <div className="col-span-2 relative group md:flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 group-focus-within:text-green-600 transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Cari nama tanaman..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`${INPUT_CLASS} pl-12 border-none bg-transparent focus:ring-0`} // Kita bersihkan border dalem karena udah ada container putih
            />
          </div>

          {/* 2. FILTER: Fixed Width Ramping */}
          <div className="col-span-1 md:w-48 md:shrink-0">
            <FancySelect 
              icon={<Filter size={18} />}
              value={activeCategory}
              onChange={setActiveCategory}
              options={categoryOptions}
              placeholder="Kategori"
            />
          </div>

          {/* 3. SORT: Fixed Width Ramping */}
          <div className="col-span-1 md:w-44 md:shrink-0">
            <FancySelect 
              icon={<SlidersHorizontal size={18} />}
              value={sortOrder}
              onChange={setSortOrder}
              options={sortOptions}
              placeholder="Urutan"
            />
          </div>

        </div>
      </div>
    </section>
  );
}

// --- FANCY SELECT (Sama dengan PlantToolbar biar konsisten) ---
function FancySelect({ icon, value, onChange, options, placeholder }: any) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) setIsOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedLabel = options.find((o: any) => o.value === value)?.label || placeholder;

  return (
    <div className="relative w-full" ref={containerRef}>
      <div 
        onClick={() => setIsOpen(!isOpen)} 
        className={`${SELECT_TRIGGER_CLASS} ${isOpen ? 'ring-4 ring-green-800/5 border-green-600' : ''}`}
      >
        <div className="flex items-center gap-2 overflow-hidden">
          <span className="text-stone-400 shrink-0">{icon}</span>
          <span className="truncate font-medium text-stone-700">{selectedLabel}</span>
        </div>
        <ChevronDown size={14} className="text-stone-400 shrink-0" />
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute top-full right-0 mt-2 w-full min-w-45 z-60 overflow-hidden rounded-2xl border border-stone-100 bg-white shadow-xl py-1"
          >
            <div className="max-h-60 overflow-y-auto scrollbar-hide">
              {options.map((option: any) => (
                <div
                  key={option.value}
                  onClick={() => { onChange(option.value); setIsOpen(false); }}
                  className={`flex items-center justify-between px-4 py-3 text-sm cursor-pointer transition-colors ${
                    value === option.value ? 'bg-green-50 text-green-800 font-bold' : 'text-stone-600 hover:bg-stone-50'
                  }`}
                >
                  <span>{option.label}</span>
                  {value === option.value && <Check size={14} className="text-green-600" />}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}