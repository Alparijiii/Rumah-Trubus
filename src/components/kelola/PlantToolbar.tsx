"use client";

import { useState, useEffect, useRef } from "react";
import { Plus, Search, Filter, SlidersHorizontal, ChevronDown, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const BASE_CLASS = "relative w-full rounded-2xl border border-stone-200 bg-stone-50 transition-all text-sm font-sans";
const INPUT_CLASS = `${BASE_CLASS} py-3 px-4 outline-none focus:border-green-600 focus:ring-4 focus:ring-green-800/5 text-stone-700 placeholder:text-stone-400`;
const SELECT_TRIGGER_CLASS = `${BASE_CLASS} flex items-center justify-between py-3 px-4 cursor-pointer hover:bg-stone-100 hover:border-green-600/30 active:scale-[0.98]`;

// SYARAT MATI: BUTTON WAJIB BULAT (ROUNDED-FULL)
const SHARED_ADD_STYLE = "flex items-center justify-center bg-green-800 text-white shadow-lg shadow-green-900/10 hover:bg-green-700 transition-all active:scale-90 rounded-full";

interface PlantToolbarProps {
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  filterCategory: string;
  setFilterCategory: (val: string) => void;
  sortBy: string;
  setSortBy: (val: string) => void;
  categories: any[];
  onAddClick: () => void;
}

export default function PlantToolbar({
  searchQuery, setSearchQuery,
  filterCategory, setFilterCategory,
  sortBy, setSortBy,
  categories, onAddClick
}: PlantToolbarProps) {
  
  const sortOptions = [
    { value: "newest", label: "Terbaru" },
    { value: "oldest", label: "Terlama" },
    { value: "stock-asc", label: "Stok Sedikit" },
    { value: "stock-desc", label: "Stok Banyak" },
    { value: "name-az", label: "Nama A-Z" },
    { value: "name-za", label: "Nama Z-A" },
  ];

  const categoryOptions = [
    { value: "all", label: "Semua Kategori" },
    ...categories.map((c) => ({ value: c.name, label: c.name }))
  ];

  return (
    <div className="mb-6">
      {/* LOGIC LAYOUT:
        - Mobile: Grid 2 Kolom (Biar Filter & Sort sebelahan).
        - Desktop (md): FLEXBOX.
          Kenapa Flex? Biar SEARCH (flex-1) makan semua sisa ruang, 
          dan BUTTON (+) cuma ngambil space seupil yg dia butuhin. 
          Gak ada lagi sisa 'tanah kosong'.
      */}
      <div className="grid grid-cols-2 gap-3 md:flex md:items-center md:w-full">
        
        {/* 1. SEARCH: Di Desktop dia jadi 'flex-1' (Melar Maksimal) */}
        <div className="col-span-2 relative group md:flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 group-focus-within:text-green-600 transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Cari nama tanaman..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`${INPUT_CLASS} pl-12`}
          />
        </div>

        {/* 2. FILTER: Fixed Width di Desktop biar rapi */}
        <div className="col-span-1 md:w-48 md:shrink-0">
          <FancySelect 
            icon={<Filter size={18} />}
            value={filterCategory}
            onChange={setFilterCategory}
            options={categoryOptions}
            placeholder="Kategori"
          />
        </div>

        {/* 3. SORT: Fixed Width di Desktop biar rapi */}
        <div className="col-span-1 md:w-48 md:shrink-0">
          <FancySelect 
            icon={<SlidersHorizontal size={18} />}
            value={sortBy}
            onChange={setSortBy}
            options={sortOptions}
            placeholder="Urutan"
          />
        </div>

        {/* 4. BUTTON DESKTOP: Cuma muncul di MD keatas */}
        {/* Gak pake Grid Column, dia cuma ngambil width 3rem (w-12) */}
        <div className="hidden md:block md:shrink-0">
          <button 
            onClick={onAddClick}
            className={`${SHARED_ADD_STYLE} h-10 w-10`} 
            title="Tambah Tanaman"
          >
            <Plus size={24} />
          </button>
        </div>

      </div>

      {/* 5. MOBILE FLOATING BUTTON (Tetap Mengambang) */}
      <button 
        onClick={onAddClick}
        className={`${SHARED_ADD_STYLE} md:hidden fixed bottom-6 right-6 z-50 h-14 w-14 shadow-2xl`}
      >
        <Plus size={28} />
      </button>
    </div>
  );
}

// --- FANCY SELECT ---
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
            className="absolute top-full right-0 mt-2 w-full min-w-50 z-60 overflow-hidden rounded-2xl border border-stone-100 bg-white shadow-xl py-1"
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