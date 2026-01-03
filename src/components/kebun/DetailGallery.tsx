"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sprout } from "lucide-react";

interface DetailGalleryProps {
  images: { image_url: string; is_primary: boolean }[];
  name: string;
  stock: number;
}

export default function DetailGallery({ images, name, stock }: DetailGalleryProps) {
  const primaryImg = images.find(img => img.is_primary) || images[0];
  const [activeImage, setActiveImage] = useState<string | null>(primaryImg?.image_url || null);

  return (
    // Kita kasih max-w-xl (sekitar 500-600px) biar gak melebar kemana-mana di desktop
    <div className="flex flex-col gap-4 w-full max-w-125 mx-auto lg:sticky lg:top-32 lg:h-fit">
      
      {/* GAMBAR UTAMA: Pake aspect-square (1:1) ala Tokopedia */}
      <motion.div 
        layout
        className="relative aspect-square w-full overflow-hidden rounded-3xl bg-white border border-stone-200 shadow-sm"
      >
        <AnimatePresence mode="wait">
          {activeImage ? (
            <motion.img 
              key={activeImage}
              src={activeImage} 
              alt={name} 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full object-contain" // Object contain biar gambar gak kepotong paksa
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-stone-200">
              <Sprout className="h-20 w-20" />
            </div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* THUMBNAIL: Kecil aja di bawahnya */}
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setActiveImage(img.image_url)}
              className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                activeImage === img.image_url 
                  ? "border-green-700 shadow-sm" 
                  : "border-stone-100 opacity-60 hover:opacity-100"
              }`}
            >
              <img 
                src={img.image_url} 
                alt={`${name} ${idx}`} 
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}