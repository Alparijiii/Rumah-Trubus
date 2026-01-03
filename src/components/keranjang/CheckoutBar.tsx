"use client";

import React from "react";
import { Loader2, MessageCircle, ArrowRight } from "lucide-react";

interface Props {
  totalPrice: number;
  itemCount: number;
  onCheckout: () => void;
  isLoading: boolean;
  disabled: boolean;
}

export default function CheckoutBar({
  totalPrice,
  itemCount,
  onCheckout,
  isLoading,
  disabled,
}: Props) {
  return (
    <div className="fixed bottom-0 left-0 w-full bg-white/90 backdrop-blur-md border-t border-stone-200 p-4 z-40">
      <div className="mx-auto max-w-3xl flex items-center justify-between gap-4">
        
        {/* Total Info */}
        <div className="flex flex-col">
          <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">
            Ringkasan ({itemCount} Item)
          </span>
          <span className="text-2xl font-serif font-bold text-stone-900">
            {new Intl.NumberFormat("id-ID", {
              style: "currency",
              currency: "IDR",
              maximumFractionDigits: 0,
            }).format(totalPrice)}
          </span>

          {/* Context helper */}
          <span className="text-[11px] text-stone-500 mt-1">
            Pesanan akan dikonfirmasi oleh admin
          </span>
        </div>

        {/* Action Button */}
        <button
          onClick={onCheckout}
          disabled={disabled || isLoading}
          className={`flex-1 max-w-60 h-14 rounded-2xl font-bold text-white flex items-center justify-center gap-3 transition-all active:scale-95 shadow-lg ${
            disabled
              ? "bg-stone-300 cursor-not-allowed shadow-none text-stone-500"
              : "bg-green-800 hover:bg-green-700 shadow-green-900/20"
          }`}
        >
          {isLoading ? (
            <Loader2 className="animate-spin" />
          ) : (
            <>
              <span className="uppercase tracking-widest text-xs">
                Ajukan Pesanan
              </span>
              <ArrowRight size={18} />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
