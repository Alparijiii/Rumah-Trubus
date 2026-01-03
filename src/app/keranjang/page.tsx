"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, Loader2, MessageCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

// Hooks
import { useAuthUser } from "@/hooks/useAuthUser";
import { useRedirectLogin } from "@/hooks/useRedirectLogin";

// Modular Components
import CartItemCard from "@/components/keranjang/CartItemCard";
import DeliveryCard from "@/components/keranjang/DeliveryCard";
import CheckoutBar from "@/components/keranjang/CheckoutBar";
import { BuyerData } from "@/components/keranjang/types";

export default function KeranjangPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuthUser();
  const { requireLogin } = useRedirectLogin();

  // Data States
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [plants, setPlants] = useState<any[]>([]);
  const [buyerData, setBuyerData] = useState<BuyerData>({ name: "", phone: "", address: "" });
  
  // UI States
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState({ id: "", waUrl: "" });

  const didInit = useRef(false);

  // --- 1. INIT LOAD (Cart + Buyer Data from LocalStorage) ---
  useEffect(() => {
    async function init() {
      try {
        // Load Cart
        const rawCart = localStorage.getItem("cart");
        setCartItems(rawCart ? JSON.parse(rawCart) : []);

        // Load Buyer Data (Supaya gak ngetik ulang)
        const rawBuyer = localStorage.getItem("buyer_data");
        if (rawBuyer) setBuyerData(JSON.parse(rawBuyer));

        // Fetch Plants Data for details
        const res = await fetch("/api/plants");
        const data = await res.json();
        setPlants(data ?? []);
      } catch (e) { console.error(e); } 
      finally { didInit.current = true; setLoading(false); }
    }
    init();
  }, []);

  // --- 2. SYNC EFFECT ---
  useEffect(() => {
    if (didInit.current) {
      localStorage.setItem("cart", JSON.stringify(cartItems));
      // Trigger event storage biar navbar badge update
      window.dispatchEvent(new Event("storage"));
    }
  }, [cartItems]);

  const handleSaveBuyer = (data: BuyerData) => {
    setBuyerData(data);
    localStorage.setItem("buyer_data", JSON.stringify(data));
  };

  // --- 3. COMPUTED DATA ---
  const plantMap = useMemo(() => new Map(plants.map(p => [p.id, p])), [plants]);

  const totalPrice = useMemo(() => {
    return cartItems.reduce((acc, item) => {
      const p = plantMap.get(item.plant_id);
      return p ? acc + (p.price * item.quantity) : acc;
    }, 0);
  }, [cartItems, plantMap]);

  // --- 4. HANDLERS ---
  const handleCheckout = async () => {
    if (!user) return requireLogin();
    
    // Final validation (Just in case)
    if (!buyerData.name || !buyerData.phone || !buyerData.address) {
      alert("Mohon lengkapi data pengiriman dulu ya.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buyer_name: buyerData.name,
          buyer_phone: buyerData.phone,
          buyer_address: buyerData.address,
          items: cartItems,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setOrderSuccess({ id: data.order_id, waUrl: data.wa_url });
      setCartItems([]);
      localStorage.removeItem("cart");
      window.dispatchEvent(new Event("storage"));
    } catch (e: any) {
      alert(e.message || "Gagal checkout.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- RENDER LOADING ---
  if (loading || authLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-stone-50">
      <Loader2 className="animate-spin h-10 w-10 text-green-800" />
    </div>
  );

  // --- RENDER SUCCESS STATE ---
  if (orderSuccess.id) {
    return (
      <main className="min-h-screen bg-stone-50 flex items-center justify-center px-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-white rounded-[2.5rem] p-8 border border-green-100 shadow-xl text-center"
        >
           <div className="w-20 h-20 bg-green-50 text-green-700 rounded-full flex items-center justify-center mx-auto mb-6">
              <MessageCircle size={40} />
           </div>
           <h2 className="font-serif text-3xl mb-3 text-stone-900 font-bold">Pesanan Masuk!</h2>
           <p className="text-stone-500 mb-8 leading-relaxed">
             Data pesananmu sudah Bapak terima. Yuk lanjut ke WhatsApp buat konfirmasi.
           </p>
           <div className="space-y-3">
              <a 
                href={orderSuccess.waUrl} target="_blank" rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full rounded-2xl bg-green-800 py-4 font-bold text-white hover:bg-green-700 transition-all shadow-lg shadow-green-900/20"
              >
                <img src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg" className="h-5 w-5 invert brightness-0" alt="WA" />
                Buka WhatsApp
              </a>
              <Link href="/transaksi" className="block w-full rounded-2xl bg-stone-100 py-4 font-bold text-stone-600 hover:bg-stone-200 transition-all">
                Cek Status Pesanan
              </Link>
           </div>
        </motion.div>
      </main>
    );
  }

  // --- RENDER EMPTY STATE ---
  if (cartItems.length === 0) {
    return (
      <main className="min-h-screen bg-stone-50 pt-28 pb-20 px-6 flex flex-col items-center justify-center text-center">
        <div className="mb-6 p-8 bg-white rounded-full shadow-sm border border-stone-100">
          <ShoppingBag size={48} className="text-stone-300" />
        </div>
        <h2 className="font-serif text-3xl text-stone-800 mb-2">Keranjang Kosong</h2>
        <p className="text-stone-400 mb-8">Belum ada tanaman yang mau diadopsi nih.</p>
        <Link href="/kebun" className="px-8 py-3 bg-green-800 text-white rounded-xl font-bold hover:bg-green-700 transition-all">
          Cari Tanaman
        </Link>
      </main>
    );
  }

  // --- RENDER MAIN CONTENT ---
  return (
    <main className="min-h-screen bg-stone-50 pt-24 pb-32 text-stone-800 px-6">
      <div className="mx-auto max-w-3xl">

        {/* 1. DELIVERY DATA (TOP) */}
        <DeliveryCard 
          data={buyerData} 
          onSave={handleSaveBuyer} 
        />

        {/* 2. CART ITEMS (MIDDLE) */}
        <div className="space-y-4">
          <h3 className="font-bold text-xs uppercase tracking-widest text-stone-400 ml-2">Daftar Barang</h3>
          <AnimatePresence mode="popLayout">
            {cartItems.map((item) => (
              <CartItemCard 
                key={item.plant_id} 
                plant={plantMap.get(item.plant_id)} 
                quantity={item.quantity} 
                onUpdateQty={(id, d) => setCartItems(p => p.map(it => it.plant_id === id ? {...it, quantity: Math.max(1, it.quantity + d)} : it))}
                onRemove={(id) => setCartItems(p => p.filter(it => it.plant_id !== id))}
              />
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* 3. STICKY BOTTOM ACTION */}
      <CheckoutBar 
        totalPrice={totalPrice} 
        itemCount={cartItems.length}
        isLoading={isSubmitting}
        onCheckout={handleCheckout}
        disabled={!buyerData.name || !buyerData.phone || !buyerData.address}
      />
    </main>
  );
}