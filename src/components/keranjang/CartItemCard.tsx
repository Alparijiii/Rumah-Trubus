"use client";

import React, { useState, useEffect } from "react";
import { Trash2, Plus, Minus, Sprout } from "lucide-react";
import { motion } from "framer-motion";

interface CartItemCardProps {
  plant: any;
  quantity: number;
  onUpdateQty: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
}

export default function CartItemCard({ plant, quantity, onUpdateQty, onRemove }: CartItemCardProps) {
  // State untuk menyimpan stock data
  const [stock, setStock] = useState<number>(0);
  const [stockLoading, setStockLoading] = useState(true);

  // Fetch stock data saat component mount
  useEffect(() => {
    async function fetchStock() {
      try {
        const res = await fetch(`/api/plants?stock_only=true&plant_id=${plant.id}`);
        const data = await res.json();
        
        if (data && data.stock !== undefined) {
          setStock(data.stock);
        }
      } catch (error) {
        console.error("Failed to fetch stock:", error);
        setStock(0); // Default ke 0 jika error
      } finally {
        setStockLoading(false);
      }
    }

    if (plant?.id) {
      fetchStock();
    }
  }, [plant?.id]);

  // Fallback image logic
  const imageUrl = plant?.image_url || null;

  // Logic pembatasan quantity
  const maxQuantity = stock;
  const isMaxReached = quantity >= maxQuantity;
  const isOutOfStock = stock <= 0;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex items-center gap-5 p-4 rounded-4xl bg-white border border-stone-100 shadow-sm hover:shadow-md transition-all group"
    >
      {/* Thumbnail */}
      <div className="h-24 w-24 shrink-0 rounded-2xl bg-stone-50 flex items-center justify-center overflow-hidden border border-stone-100 relative">
        {imageUrl ? (
          <img 
            src={imageUrl} 
            alt={plant.name} 
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" 
          />
        ) : (
          <Sprout className="h-8 w-8 text-stone-300 opacity-50" />
        )}
      </div>

      {/* Info & Action */}
      <div className="flex flex-1 flex-col justify-between self-stretch py-1">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-serif text-lg font-bold text-stone-900 leading-tight">
              {plant?.name || "Tanaman"}
            </h3>
            <p className="text-xs font-bold uppercase tracking-wider text-stone-400 mt-1">
              {plant?.categories?.name || "Koleksi"}
            </p>
            {/* Stock Info */}
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-stone-500">Stock:</span>
              <span className={`text-xs font-bold ${stock <= 0 ? 'text-red-500' : 'text-green-700'}`}>
                {stockLoading ? "Loading..." : stock > 0 ? `${stock} tersedia` : 'Habis'}
              </span>
            </div>
          </div>
          <button 
            onClick={() => onRemove(plant.id)}
            className="p-2 -mr-2 text-stone-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
            title="Hapus item"
          >
            <Trash2 size={18} />
          </button>
        </div>

        <div className="flex items-end justify-between mt-auto pt-2">
          <p className="text-base font-bold text-green-800">
            {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(plant?.price ?? 0)}
          </p>

          {/* Quantity Stepper dengan pembatasan */}
          <div className="flex items-center gap-1 bg-stone-100/80 p-1 rounded-xl border border-stone-200/50">
            <button 
              onClick={() => onUpdateQty(plant.id, -1)}
              className="w-8 h-8 flex items-center justify-center bg-white rounded-lg text-stone-500 shadow-sm hover:text-stone-900 active:scale-90 transition-all disabled:opacity-50"
              disabled={quantity <= 1 || isOutOfStock}
            >
              <Minus size={14} />
            </button>
            <span className="w-8 text-center font-bold text-sm text-stone-800">{quantity}</span>
            <button 
              onClick={() => onUpdateQty(plant.id, 1)}
              className={`w-8 h-8 flex items-center justify-center bg-white rounded-lg text-stone-500 shadow-sm hover:text-stone-900 active:scale-90 transition-all ${
                isMaxReached || isOutOfStock ? 'opacity-50 cursor-not-allowed' : ''
              }`}
              disabled={isMaxReached || isOutOfStock}
              title={isMaxReached ? "Maksimal stock tercapai" : isOutOfStock ? "Stok habis" : "Tambah item"}
            >
              <Plus size={14} />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}