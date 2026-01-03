"use client";

import { motion } from "framer-motion";
import { Trash2, Sprout } from "lucide-react";
import Link from "next/link";

interface WishlistCardProps {
  item: any;
  onRemove: (id: number) => void;
}

export default function WishlistCard({ item, onRemove }: WishlistCardProps) {
  const plant = item.plants;
  
  // Logic ambil gambar utama
  const imageUrl = plant.plant_images?.find((img: any) => img.is_primary)?.image_url 
    || plant.plant_images?.[0]?.image_url 
    || plant.image_url;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="group relative flex flex-col bg-white rounded-3xl border border-stone-100 overflow-hidden shadow-sm hover:shadow-xl hover:shadow-stone-200/40 transition-all duration-300"
    >
      <Link href={`/kebun/${plant.slug}`} className="flex-1 flex flex-col">
        {/* Image Area */}
        <div className="aspect-4/5 bg-stone-100 flex items-center justify-center overflow-hidden relative">
          {imageUrl ? (
            <img 
              src={imageUrl} 
              alt={plant.name} 
              className="object-cover w-full h-full transition duration-500 group-hover:scale-105" 
            />
          ) : (
            <Sprout className="h-12 w-12 text-stone-200" />
          )}
          
          {plant.stock <= 0 && (
            <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center">
              <span className="bg-stone-900 text-white px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-lg">
                Habis
              </span>
            </div>
          )}
        </div>

        {/* Info Area */}
        <div className="p-4 flex flex-col flex-1">
          <div className="mb-2">
            <span className="text-[9px] font-bold uppercase tracking-widest text-green-700 bg-green-50 px-2 py-0.5 rounded-md">
              {plant.categories?.name || "Koleksi"}
            </span>
          </div>

          <h3 className="font-serif text-lg text-stone-900 leading-tight group-hover:text-green-800 transition-colors line-clamp-1 mb-auto">
            {plant.name}
          </h3>

          <div className="pt-4 mt-4 border-t border-stone-50 flex items-center justify-between">
            <p className="font-bold text-base text-stone-800">
              Rp{plant.price?.toLocaleString("id-ID")}
            </p>
            
            <button
              onClick={(e) => {
                e.preventDefault();
                onRemove(plant.id);
              }}
              className="p-2.5 rounded-xl bg-red-50 text-red-400 hover:bg-red-500 hover:text-white transition-all active:scale-90 shadow-sm"
              title="Hapus"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}