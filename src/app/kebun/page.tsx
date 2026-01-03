"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Sprout } from "lucide-react";

// Hooks Custom
import { useAuthUser } from "@/hooks/useAuthUser";
import { useRedirectLogin } from "@/hooks/useRedirectLogin";

// Komponen Modular
import KebunFilter from "@/components/kebun/KebunFilter";
import PlantCard from "@/components/kebun/PlantCard";

export default function KebunPage() {
  // --- STATE ---
  const [plants, setPlants] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  const [activeCategory, setActiveCategory] = useState("Semua");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  
  // Debouncing States
  const [searchTerm, setSearchTerm] = useState(""); // Input yang nempel di keyboard
  const [searchQuery, setSearchQuery] = useState(""); // Filter beneran yang nunggu delay

  const { user, role } = useAuthUser();
  const { requireLogin } = useRedirectLogin();

  // --- FETCH DATA ---
  useEffect(() => {
    async function init() {
      try {
        const [resPlants, resCats] = await Promise.all([
          fetch("/api/plants"),
          fetch("/api/categories"),
        ]);
        const dataPlants = await resPlants.json();
        const dataCats = await resCats.json();
        setPlants(dataPlants ?? []);
        setCategories(dataCats ?? []);
      } catch (err) {
        console.error("Gagal panen data:", err);
      } finally {
        setLoadingData(false);
      }
    }
    init();
  }, []);

  // --- LOGIC DEBOUNCING ---
  // Tiap kali lu ngetik, timer direset. Kalau lu diem 500ms, baru filter jalan.
  useEffect(() => {
    const handler = setTimeout(() => {
      setSearchQuery(searchTerm);
    }, 500);

    return () => clearTimeout(handler);
  }, [searchTerm]);

  // --- LOGIC FILTER & SORT ---
  const filteredPlants = plants
    .filter((plant) => {
      const categoryName = plant.categories?.name || "Lainnya";
      const matchCategory =
        activeCategory === "Semua" || categoryName === activeCategory;

      // Filter pake searchQuery (yang sudah didebounce)
      const matchSearch = plant.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

      return matchCategory && matchSearch;
    })
    .sort((a, b) => {
      return sortOrder === "asc"
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name);
    });

  // --- LOGIC ADD TO CART ---
  function handleAddToCart(plantId: string) {
    if (role === "OWNER") return;
    if (!user) {
      requireLogin();
      return;
    }
    try {
      const raw = localStorage.getItem("cart");
      const cart: Array<{ plant_id: string; quantity: number }> = raw
        ? JSON.parse(raw)
        : [];
      const exists = cart.some((it) => it.plant_id === plantId);
      if (exists) return;
      const nextCart = [...cart, { plant_id: plantId, quantity: 1 }];
      localStorage.setItem("cart", JSON.stringify(nextCart));
      window.dispatchEvent(new Event("storage"));
    } catch (e) {
      console.error("Gagal masuk keranjang:", e);
    }
  }

  // --- RENDER PAGE ---
  return (
    <main className="min-h-screen bg-stone-50 pt-28 pb-4 text-stone-800">
    <KebunFilter
        searchQuery={searchTerm}
        setSearchQuery={setSearchTerm}
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
        sortOrder={sortOrder}
        setSortOrder={setSortOrder}
        categories={categories}
      />

      <section>
        <div className="mx-auto max-w-300 px-6">
          {loadingData ? (
            <div className="flex flex-col items-center justify-center py-32 space-y-4">
              <Loader2 className="animate-spin text-green-800 h-10 w-10" />
              <p className="text-stone-400 font-medium animate-pulse">
                Sedang mengecek kebun...
              </p>
            </div>
          ) : filteredPlants.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[2.5rem] border border-stone-100 shadow-sm px-6 text-center">
              <div className="bg-stone-50 p-6 rounded-full mb-4">
                <Sprout className="h-10 w-10 text-stone-300" />
              </div>
              <h3 className="text-xl font-serif text-stone-800 mb-2">
                Belum nemu tanamannya.
              </h3>
              <p className="text-stone-400 text-sm max-w-md">
                Mungkin namanya beda atau lagi istirahat di green house. Coba
                cari kata kunci lain, Bre.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 lg:gap-6">
              {filteredPlants.map((plant) => (
                <PlantCard
                  key={plant.id}
                  plant={plant}
                  onAddToCart={handleAddToCart}
                  user={user}
                  role={role}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
