"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Share2, Heart, Loader2, Sprout, ShoppingBag, Check } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';

// Hooks
import { useAuthUser } from '@/hooks/useAuthUser';
import { useRedirectLogin } from '@/hooks/useRedirectLogin';

// Components
import DetailGallery from '@/components/kebun/DetailGallery';
import DetailInfo from '@/components/kebun/DetailInfo';

export default function PlantDetailPage() {
  const params = useParams();
  const { user, role, loading: authLoading } = useAuthUser();
  const { requireLogin } = useRedirectLogin();

  const [plant, setPlant] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // State Aksi
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [isAddingCart, setIsAddingCart] = useState(false);
  const [addedSuccess, setAddedSuccess] = useState(false);

  useEffect(() => {
    async function getDetail() {
      try {
        // Fetch semua plant (biar simple, idealnya fetch by slug di API)
        const res = await fetch("/api/plants"); 
        const allPlants = await res.json();
        
        const found = allPlants.find((p: any) => p.slug === params.slug);
        
        if (found) {
          setPlant(found);
          if (user) checkWishlistStatus(found.id);
        }
      } catch (err) {
        console.error("Gagal load detail:", err);
      } finally {
        setLoading(false);
      }
    }
    
    if (!authLoading) getDetail();
  }, [params.slug, authLoading, user]);

  const checkWishlistStatus = async (plantId: number) => {
    try {
      const res = await fetch("/api/whislist");
      if (res.ok) {
        const list = await res.json();
        setIsInWishlist(list.some((item: any) => item.plants.id === plantId));
      }
    } catch (e) { console.error(e); }
  };

  const toggleWishlist = async () => {
    if (!user) return requireLogin();
    if (!plant || wishlistLoading) return;
    
    setWishlistLoading(true);
    try {
      const method = isInWishlist ? "DELETE" : "POST";
      const url = isInWishlist ? `/api/whislist?plant_id=${plant.id}` : "/api/whislist";
      
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: isInWishlist ? undefined : JSON.stringify({ plant_id: plant.id }),
      });

      if (res.ok) setIsInWishlist(!isInWishlist);
    } catch (e) { console.error(e); } 
    finally { setWishlistLoading(false); }
  };

  // --- LOGIC ADD TO CART ---
  const handleAddToCart = () => {
    if (!user) return requireLogin();
    if (plant.stock <= 0) return;

    setIsAddingCart(true);

    // Simulasi delay biar kerasa prosesnya (UX)
    setTimeout(() => {
      try {
        const raw = localStorage.getItem("cart");
        const cart: Array<{ plant_id: string; quantity: number }> = raw ? JSON.parse(raw) : [];

        const exists = cart.some((it) => it.plant_id === plant.id);
        if (!exists) {
          const nextCart = [...cart, { plant_id: plant.id, quantity: 1 }];
          localStorage.setItem("cart", JSON.stringify(nextCart));
          window.dispatchEvent(new Event("storage")); // Update badge navbar
        }
        
        setAddedSuccess(true);
        // Reset status sukses setelah 2 detik
        setTimeout(() => setAddedSuccess(false), 2000);
      } catch (e) {
        console.error("Gagal masuk keranjang", e);
      } finally {
        setIsAddingCart(false);
      }
    }, 600);
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-stone-50">
      <Loader2 className="animate-spin text-green-800 h-10 w-10" />
    </div>
  );

  if (!plant) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-stone-50 px-6">
      <Sprout className="h-16 w-16 text-stone-200 mb-4" />
      <h1 className="font-serif text-2xl text-stone-800">Tanaman nggak ketemu, Bre.</h1>
      <Link href="/kebun" className="mt-4 text-green-800 font-bold hover:underline">Balik ke Kebun</Link>
    </div>
  );

  const galleryImages = plant.plant_images && plant.plant_images.length > 0 
    ? plant.plant_images 
    : plant.image_url 
      ? [{ image_url: plant.image_url, is_primary: true }] 
      : [];

  return (
    <main className="min-h-screen bg-stone-50 pt-24 md:pt-32 pb-4 text-stone-800">
      <div className="container mx-auto max-w-300 px-4 md:px-6">
        
        {/* BREADCRUMB / BACK */}
        <div className="mb-6">
          <Link href="/kebun" className="inline-flex items-center gap-1 text-sm text-stone-400 hover:text-green-800 transition-colors">
            <ChevronLeft size={16} />
            <span>Kembali ke Kebun</span>
          </Link>
        </div>

        {/* MAIN LAYOUT: Grid 12 kolom buat kontrol presisi */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          
          {/* SISI KIRI: Gallery (5 kolom) */}
          <div className="lg:col-span-5">
            <DetailGallery 
              images={galleryImages} 
              name={plant.name} 
              stock={plant.stock} 
            />
          </div>

          {/* SISI KANAN: Info & Aksi (7 kolom) */}
          <div className="lg:col-span-7 flex flex-col gap-8">
            <div className="bg-white rounded-4xl p-6 md:p-8 border border-stone-100 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <DetailInfo 
                  name={plant.name} 
                  category={plant.categories?.name} 
                  price={plant.price} 
                  description={plant.description} 
                  stock={plant.stock}
                />
                
                {/* ACTION BUTTONS (TOP) - Hanya untuk non-owner */}
                {role !== "OWNER" && (
                  <div className="flex gap-2">
                     <button onClick={toggleWishlist} className="p-3 rounded-xl border border-stone-100 hover:bg-red-50 hover:text-red-500 transition-all">
                        <Heart className={`h-5 w-5 ${isInWishlist ? 'fill-red-500 text-red-500' : 'text-stone-300'}`} />
                     </button>
                     {/* <button className="p-3 rounded-xl border border-stone-100 hover:bg-stone-50 transition-all text-stone-300 hover:text-stone-600">
                        <Share2 className="h-5 w-5" />
                     </button> */}
                  </div>
                )}
              </div>

              {/* BUY BOX: Mirip Tokopedia yang ditaruh di box khusus - Hanya untuk non-owner */}
              {role !== "OWNER" && (
                <div className="mt-8 pt-8 border-t border-stone-100">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <button
                      onClick={handleAddToCart}
                      disabled={plant.stock <= 0 || isAddingCart || addedSuccess}
                      className={`flex-1 h-14 rounded-xl font-bold transition-all flex items-center justify-center gap-3 text-sm tracking-widest ${
                        addedSuccess 
                          ? "bg-green-100 text-green-700 cursor-default" 
                          : plant.stock <= 0 
                            ? "bg-stone-100 text-stone-400" 
                            : "bg-green-800 text-white hover:bg-green-700 shadow-lg shadow-green-900/10"
                      }`}
                    >
                      {isAddingCart ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : addedSuccess ? (
                        <><Check size={18} /> Tersimpan</>
                      ) : (
                        <><ShoppingBag size={18} /> Tambah ke Keranjang</>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </main>
  );
}