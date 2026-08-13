"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check, Sprout, Plus, Heart, Loader2 } from "lucide-react";

type PlantCardProps = {
  plant: any;
  onAddToCart: (plantId: string) => void;
  user: any;
  role: string | null;
};

export default function PlantCard({
  plant,
  onAddToCart,
  user,
  role,
}: PlantCardProps) {
  const [isAdded, setIsAdded] = useState(false);
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const isOwner = role === "OWNER";

  // Check wishlist status (HANYA untuk non-owner)
  useEffect(() => {
    if (user && !isOwner) {
      checkWishlistStatus();
    }
  }, [user, plant.id, isOwner]);

  const checkWishlistStatus = async () => {
    try {
      const res = await fetch("/api/wishlist");
      if (res.ok) {
        const list = await res.json();
        setIsInWishlist(list.some((item: any) => item.plants.id === plant.id));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const toggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (isOwner) return;

    if (!user) {
      window.location.href = "/login";
      return;
    }

    if (wishlistLoading) return;

    setWishlistLoading(true);
    try {
      const method = isInWishlist ? "DELETE" : "POST";
      const url = isInWishlist
        ? `/api/wishlist?plant_id=${plant.id}`
        : "/api/wishlist";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: isInWishlist ? undefined : JSON.stringify({ plant_id: plant.id }),
      });

      if (res.ok) setIsInWishlist(!isInWishlist);
    } catch (e) {
      console.error(e);
    } finally {
      setWishlistLoading(false);
    }
  };

  const handleAddClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isOwner) return;

    onAddToCart(String(plant.id));

    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1500);
  };

  return (
    <Link href={`/kebun/${plant.slug}`} className="block h-full">
      {/* CARD CONTAINER */}
      <motion.div className="group relative h-full flex flex-col rounded-3xl bg-white border border-stone-100 shadow-sm overflow-hidden hover:shadow-xl hover:shadow-stone-200/50 transition-all duration-300">
        
        {/* IMAGE SECTION */}
        <div className="aspect-4/5 bg-stone-100 flex items-center justify-center overflow-hidden relative">
          {plant.image_url ? (
            <img
              src={plant.image_url}
              alt={plant.name}
              className="object-cover w-full h-full"
            />
          ) : (
            <Sprout className="h-12 w-12 text-stone-300/50" />
          )}

          {/* WISHLIST BUTTON */}
          {!isOwner && (
            <button
              onClick={toggleWishlist}
              disabled={wishlistLoading}
              className={`absolute top-3 right-3 z-20 p-2.5 rounded-full bg-white/90 backdrop-blur-sm border border-stone-100 shadow-sm transition-all active:scale-95 ${
                isInWishlist
                  ? "text-red-500 hover:bg-red-50"
                  : "text-stone-400 hover:text-red-500 hover:bg-red-50"
              }`}
            >
              {wishlistLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Heart
                  className={`h-4 w-4 ${isInWishlist ? "fill-current" : ""}`}
                />
              )}
            </button>
          )}

          {/* OUT OF STOCK OVERLAY */}
          {plant.stock <= 0 && (
            <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center z-10">
              <span className="bg-stone-900 text-white px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-lg">
                Habis
              </span>
            </div>
          )}
        </div>

        {/* INFO SECTION */}
        <div className="p-4 flex flex-col flex-1">
          {/* CATEGORY */}
          <div className="mb-2">
            <span className="text-[9px] font-bold uppercase tracking-widest text-green-700 bg-green-50 px-2 py-0.5 rounded-md">
              {plant.categories?.name || "Koleksi"}
            </span>
          </div>

          {/* TITLE */}
          <h3 className="font-serif text-lg text-stone-900 leading-tight group-hover:text-green-800 transition-colors line-clamp-2 mb-2">
            {plant.name}
          </h3>

          <div className="mt-auto pt-3 flex flex-col gap-3 border-t border-stone-50">
            {/* PRICE & STOCK ROW */}
            <div className="flex items-center justify-between">
              <p className="font-bold text-base text-stone-800">
                Rp{plant.price?.toLocaleString("id-ID")}
              </p>
              {/* <div className="text-[10px] font-bold">
                {plant.stock > 0 ? (
                  <span className="text-stone-400">
                    Stok: {plant.stock}
                  </span>
                ) : (
                  <span className="text-red-600 bg-red-50 px-2 py-0.5 rounded">
                    Habis
                  </span>
                )}
              </div> */}
            </div>

            {/* BUTTON ADD TO CART (CHANGED TO GREEN THEME) */}
            {!isOwner && (
              <button
                onClick={handleAddClick}
                disabled={plant.stock <= 0}
                className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-[10px] font-bold uppercase tracking-widest transition-all ${
                  isAdded
                    ? "bg-green-800 text-white shadow-md shadow-green-900/20"
                    : "bg-green-50 text-green-700 hover:bg-green-800 hover:text-white"
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {isAdded ? <Check size={14} /> : <Plus size={14} />}
                <span>{isAdded ? "Masuk" : "Keranjang"}</span>
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </Link>
  );
}