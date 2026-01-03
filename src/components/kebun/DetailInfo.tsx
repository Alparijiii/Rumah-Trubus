"use client";

import React from "react";
import { MessageCircle } from "lucide-react";

interface DetailInfoProps {
  name: string;
  category: string;
  price: number;
  description: string;
  stock: number;
}

export default function DetailInfo({ name, category, price, description, stock }: DetailInfoProps) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-green-700">
          {category || "Koleksi Kebun"}
        </p>
        {/* Font size disesuaikan: 4xl di desktop udah cukup besar & elegan */}
        <h1 className="mb-2 font-serif text-3xl md:text-4xl font-bold text-stone-900 tracking-tight">
          {name}
        </h1>
        
        <div className="flex items-baseline gap-2 mt-4">
          <span className="text-3xl font-extrabold text-stone-900 tracking-tighter">
            Rp{price?.toLocaleString("id-ID")}
          </span>
        </div>
      </div>

      <div className="h-px w-full bg-stone-100" />

      {/* DESKRIPSI: Lebih compact */}
      <div className="space-y-3">
        <h3 className="flex items-center gap-2 text-sm font-bold text-stone-800 uppercase tracking-wider">
          <MessageCircle className="h-4 w-4 text-green-700" />
          Detail Tanaman
        </h3>
        <div className="rounded-2xl bg-stone-50 p-5 border border-stone-100 w-full">
          <p className="text-sm leading-relaxed text-stone-600">
            {description || "Tanaman sehat walafiat, dirawat dengan kasih sayang."}
          </p>
        </div>
      </div>

      {/* INFO STOK */}
      <div className="flex items-center gap-4 text-sm">
        <span className="text-stone-500">Ketersediaan:</span>
        <span className={`font-bold ${stock > 0 ? 'text-green-700' : 'text-red-500'}`}>
          {stock > 0 ? `${stock} item ready` : 'Habis Terjual'}
        </span>
      </div>
    </div>
  );
}