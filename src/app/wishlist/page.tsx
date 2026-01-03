"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuthUser } from "@/hooks/useAuthUser";
import { AnimatePresence } from "framer-motion";

// Modular Components
import WishlistEmpty from "@/components/wishlist/WishlistEmpty";
import WishlistCard from "@/components/wishlist/WishlistCard";

export default function WishlistPage() {
  const [wishlistItems, setWishlistItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { user, loading: authLoading } = useAuthUser();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }
    if (user && !authLoading) loadWishlist();
  }, [user, authLoading, router]);

  async function loadWishlist() {
    try {
      const res = await fetch("/api/whislist");
      if (res.ok) {
        const data = await res.json();
        setWishlistItems(data ?? []);
      }
    } catch (err) {
      console.error("Gagal load wishlist:", err);
    } finally {
      setLoading(false);
    }
  }

  const removeFromWishlist = async (plantId: number) => {
    // Optimistic Update
    setWishlistItems((prev) => prev.filter((item) => item.plants.id !== plantId));
    try {
      const res = await fetch(`/api/whislist?plant_id=${plantId}`, { method: "DELETE" });
      if (!res.ok) loadWishlist(); // Revert if failed
    } catch (err) {
      loadWishlist();
    }
  };

  if (authLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-stone-50">
      <Loader2 className="animate-spin text-green-800 h-10 w-10" />
    </div>
  );

  return (
    <main className="min-h-screen bg-stone-50 pt-25 pb-4 text-stone-800">
      <section className="px-6">
        <div className="mx-auto max-w-6xl">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-32 text-stone-400">
              <Loader2 className="animate-spin mb-3 h-8 w-8 text-green-800" />
              <span className="text-sm font-medium">Membuka catatan...</span>
            </div>
          ) : wishlistItems.length === 0 ? (
            <WishlistEmpty />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 lg:gap-6">
              <AnimatePresence mode="popLayout">
                {wishlistItems.map((item) => (
                  <WishlistCard 
                    key={item.id} 
                    item={item} 
                    onRemove={removeFromWishlist} 
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}