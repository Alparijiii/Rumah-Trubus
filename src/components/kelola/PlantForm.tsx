"use client";

import { useState, useEffect } from "react";
import { uploadPlantImage } from "@/lib/uploadImage";
import { X, Plus, Loader2, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// --- STYLING CONSTANTS ---
const INPUT_CLASS = "w-full rounded-2xl border border-stone-200 bg-stone-50 py-3 px-4 outline-none focus:border-green-600 focus:ring-4 focus:ring-green-800/5 transition text-stone-700 placeholder:text-stone-400 font-sans text-sm";
const LABEL_CLASS = "text-[10px] font-bold uppercase tracking-widest text-stone-400 ml-1 mb-1.5 block";

interface PlantFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any; // If null, means create mode
  categories: any[];
  onSuccess: () => void;
}

export default function PlantForm({ isOpen, onClose, initialData, categories, onSuccess }: PlantFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  // Form States
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [description, setDescription] = useState("");
  const [categoryInput, setCategoryInput] = useState("");
  const [gallery, setGallery] = useState<any[]>([]);

  // Reset or Populate form when modal opens/closes or data changes
  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setName(initialData.name);
        setSlug(initialData.slug);
        setPrice(initialData.price);
        setStock(initialData.stock);
        setDescription(initialData.description || "");
        setCategoryInput(initialData.categories?.name || "");
        const imgs = initialData.plant_images?.map((img: any) => ({
          id: img.id, type: "url", data: img.image_url, preview: img.image_url
        })) || [];
        setGallery(imgs);
      } else {
        // Reset form for create mode
        setName(""); setSlug(""); setPrice(""); setStock("");
        setDescription(""); setCategoryInput(""); setGallery([]);
      }
      setError("");
    }
  }, [isOpen, initialData]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length + gallery.length > 5) return alert("Maks 5 foto!");
    const newItems = files.map(file => ({
      id: Math.random().toString(), type: "file", data: file, preview: URL.createObjectURL(file)
    }));
    setGallery(prev => [...prev, ...newItems]);
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const processedImages = await Promise.all(gallery.map(async (item, index) => ({
        image_url: item.type === "file" ? await uploadPlantImage(item.data) : item.data,
        is_primary: index === 0
      })));

      const res = await fetch("/api/plants", {
        method: initialData ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: initialData?.id, name, slug, price: Number(price), stock: Number(stock),
          description, category_name: categoryInput, images: processedImages
        }),
      });
      
      if (!res.ok) throw new Error("Gagal simpan data");
      onSuccess(); // Refresh parent data
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-stone-900/40 backdrop-blur-sm"
          />
          
          {/* Modal Content */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-4xl bg-white p-8 shadow-2xl scrollbar-hide"
          >
            {/* Header Modal */}
            <div className="mb-6 flex items-center justify-between sticky top-0 bg-white z-10 pb-2 border-b border-stone-50">
              <h2 className="font-serif text-2xl font-medium text-stone-900">
                {initialData ? "Edit Tanaman" : "Tanam Baru"}
              </h2>
              <button onClick={onClose} className="rounded-full p-2 hover:bg-stone-100 transition-colors">
                <X size={20} className="text-stone-400" />
              </button>
            </div>

            {/* Form Logic inside Modal */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                   <label className={LABEL_CLASS}>Nama & Kategori</label>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <input 
                        value={name} 
                        onChange={(e) => {
                          setName(e.target.value); 
                          if(!initialData) setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'))
                        }} 
                        placeholder="Nama Tanaman" 
                        className={INPUT_CLASS} 
                        required 
                      />
                      <input 
                        list="cat-list" 
                        value={categoryInput} 
                        onChange={(e) => setCategoryInput(e.target.value)} 
                        placeholder="Kategori" 
                        className={INPUT_CLASS} 
                      />
                      <datalist id="cat-list">{categories.map(c => <option key={c.id} value={c.name} />)}</datalist>
                   </div>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Harga (Rp)</label>
                  <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} className={INPUT_CLASS} required />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Stok</label>
                  <input type="number" value={stock} onChange={(e) => setStock(e.target.value)} className={INPUT_CLASS} required />
                </div>
              </div>

              <div>
                  <label className={LABEL_CLASS}>Deskripsi</label>
                  <textarea value={description} onChange={(e) => setDescription(e.target.value)} className={INPUT_CLASS} required />
            </div>

              <div>
                <label className={LABEL_CLASS}>Foto ({gallery.length}/5)</label>
                <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
                  {gallery.map((item) => (
                    <div key={item.id} className="relative aspect-square rounded-xl overflow-hidden border">
                      <img src={item.preview} className="h-full w-full object-cover" alt="Preview" />
                      <button type="button" onClick={() => setGallery(g => g.filter(x => x.id !== item.id))} className="absolute top-1 right-1 p-1 bg-white/80 rounded-full text-red-600"><X size={12} /></button>
                    </div>
                  ))}
                  {gallery.length < 5 && (
                    <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-stone-200 bg-stone-50 text-stone-400 hover:bg-stone-100 transition">
                      <Plus size={20} />
                      <input type="file" multiple className="hidden" onChange={handleFileChange} />
                    </label>
                  )}
                </div>
              </div>

              {error && <div className="p-3 bg-red-50 text-red-600 text-xs rounded-xl flex items-center gap-2"><AlertTriangle size={14}/> {error}</div>}

              <button disabled={loading} className="w-full py-4 bg-green-800 text-white font-bold rounded-2xl shadow-xl active:scale-95 disabled:opacity-50 transition-all">
                {loading ? <Loader2 className="animate-spin mx-auto" /> : (initialData ? "Simpan Perubahan" : "Tanam Sekarang")}
              </button>
            </form>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}