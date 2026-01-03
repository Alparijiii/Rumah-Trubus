"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useAuthUser } from "@/hooks/useAuthUser";
import { Loader2, AlertTriangle, Plus } from "lucide-react";

// Import komponen modular
import PlantToolbar from "@/components/kelola/PlantToolbar";
import PlantTable from "@/components/kelola/PlantTable";
import PlantCardList from "@/components/kelola/PlantCardList";
import PlantForm from "@/components/kelola/PlantForm";

export default function KelolaPage() {
  const { role, loading: authLoading } = useAuthUser();
  const router = useRouter();

  // Data States
  const [plants, setPlants] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // UI States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlant, setEditingPlant] = useState<any>(null);

  // Filter & Sort States
  const [searchTerm, setSearchTerm] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [filterCategory, setFilterCategory] = useState("all");

  const fetchPlants = async () => {
    setLoading(true);
    try {
      const [plantRes, catRes] = await Promise.all([
        fetch("/api/plants"),
        fetch("/api/categories")
      ]);
      const plantData = await plantRes.json();
      const catData = await catRes.json();
      
      setPlants(Array.isArray(plantData) ? plantData : []);
      setCategories(Array.isArray(catData) ? catData : []);
    } catch (error) {
      console.error("Gagal ambil data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (role === "OWNER") fetchPlants();
  }, [role]);

  // --- LOGIC DEBOUNCING ---
  useEffect(() => {
    const handler = setTimeout(() => {
      setSearchQuery(searchTerm);
    }, 500); // Delay 500ms

    return () => clearTimeout(handler);
  }, [searchTerm]);

// Logic Filtering & Sorting
  const filteredPlants = useMemo(() => {
    let result = [...plants];
    
    // Gunakan searchQuery (hasil debounce) di sini
    if (searchQuery) {
      result = result.filter(p => 
        p.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    if (filterCategory !== "all") {
      result = result.filter(p => p.categories?.name === filterCategory);
    }
    
    result.sort((a, b) => {
      switch (sortBy) {
        case "newest": return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case "oldest": return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case "stock-asc": return a.stock - b.stock;
        case "stock-desc": return b.stock - a.stock;
        case "name-az": return a.name.localeCompare(b.name);
        case "name-za": return b.name.localeCompare(a.name);
        default: return 0;
      }
    });
    return result;
  }, [plants, searchQuery, sortBy, filterCategory]);

  const handleDelete = async (id: string) => {
    if (!confirm("Yakin mau hapus tanaman ini dari kebun, Pak?")) return;
    const oldPlants = [...plants];
    setPlants(prev => prev.filter(p => p.id !== id));
    try {
      const res = await fetch(`/api/plants?id=${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Server error");
    } catch (error) {
      alert("Gagal hapus, coba lagi.");
      setPlants(oldPlants);
    }
  };

  const handleOpenEdit = (plant: any) => {
    setEditingPlant(plant);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingPlant(null);
  };

  if (authLoading) return <div className="flex min-h-screen items-center justify-center bg-stone-50"><Loader2 className="animate-spin text-green-800" size={40} /></div>;

  if (role !== "OWNER") return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-stone-50 text-center px-6">
      <AlertTriangle className="text-red-600 mb-4" size={48} />
      <h1 className="text-2xl font-serif font-bold">Area Terbatas!</h1>
      <button onClick={() => router.push("/")} className="mt-8 rounded-xl bg-stone-900 px-8 py-3 text-white">Balik ke Depan</button>
    </div>
  );

  return (
    <main className="min-h-screen bg-stone-50 pt-20 md:pt-28 pb-4 text-stone-800">
      <div className="mx-auto max-w-300 px-4 md:px-6">
        
        {/* Modular Toolbar Component */}
        <PlantToolbar 
          searchQuery={searchTerm} // Oper searchTerm (yang responsif)
          setSearchQuery={setSearchTerm} // Update searchTerm
          filterCategory={filterCategory} 
          setFilterCategory={setFilterCategory}
          sortBy={sortBy} 
          setSortBy={setSortBy}
          categories={categories}
          onAddClick={() => setIsModalOpen(true)}
        />

        {/* Content Area */}
        <div className="relative">
          {loading ? (
            <div className="py-20 text-center"><Loader2 className="animate-spin mx-auto text-green-800" /></div>
          ) : filteredPlants.length === 0 ? (
            <div className="py-20 text-center text-stone-400 italic bg-white rounded-3xl border border-dashed border-stone-200">
              Data tidak ditemukan, Bre.
            </div>
          ) : (
            <>
              {/* Modular Table (Desktop) */}
              <PlantTable 
                plants={filteredPlants} 
                onEdit={handleOpenEdit} 
                onDelete={handleDelete} 
              />
              
              {/* Modular Cards (Mobile) */}
              <PlantCardList 
                plants={filteredPlants} 
                onEdit={handleOpenEdit} 
                onDelete={handleDelete} 
              />
            </>
          )}
        </div>

        {/* Floating Action Button (Mobile Only - kept here for context access) */}
        <button 
          onClick={() => setIsModalOpen(true)}
          className="fixed bottom-6 right-6 z-40 md:hidden flex h-14 w-14 items-center justify-center rounded-full bg-green-800 text-white shadow-2xl active:scale-90 transition-transform"
        >
          <Plus size={28} />
        </button>

        {/* Modular Modal */}
        <PlantForm
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          initialData={editingPlant}
          categories={categories}
          onSuccess={() => { fetchPlants(); handleCloseModal(); }}
        />

      </div>
    </main>
  );
}