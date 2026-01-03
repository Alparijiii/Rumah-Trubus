"use client";

import Link from "next/link";
import { Heart } from "lucide-react";

export default function WishlistEmpty() {
  return (
    <div className="max-h-screen bg-stone-50 pt-40 pb-20 px-6 flex flex-col items-center justify-center text-center">
      <div className="mb-6 p-8 bg-white rounded-full shadow-sm border border-stone-100">
        <Heart size={48} className="text-stone-300" />
      </div>
      <h2 className="font-serif text-3xl text-stone-800 mb-2">Wishlist Kosong</h2>
      <p className="text-stone-400 mb-8">Belum ada tanaman yang mau diadopsi nih.</p>
      <Link href="/kebun" className="px-8 py-3 bg-green-800 text-white rounded-xl font-bold hover:bg-green-700 transition-all">
        Cari Tanaman
      </Link>
    </div>
  );
}