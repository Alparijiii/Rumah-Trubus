"use client";

import { Pencil, Trash2, Image as ImageIcon } from "lucide-react";

interface PlantCardListProps {
  plants: any[];
  onEdit: (plant: any) => void;
  onDelete: (id: string) => void;
}

export default function PlantCardList({ plants, onEdit, onDelete }: PlantCardListProps) {
  return (
    <div className="grid grid-cols-1 gap-4 md:hidden">
      {plants.map((plant) => (
        <div key={plant.id} className="bg-white p-4 rounded-3xl border border-stone-100 shadow-sm flex flex-col gap-4">
          <div className="flex gap-4">
            <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-stone-100">
              {plant.image_url ? (
                <img src={plant.image_url} className="h-full w-full object-cover" alt={plant.name} />
              ) : (
                <ImageIcon className="m-auto mt-8 text-stone-300" />
              )}
            </div>
            <div className="flex-1 flex flex-col justify-between py-1">
              <div>
                <div className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1">
                  {plant.categories?.name || "Umum"}
                </div>
                <h3 className="font-serif text-lg font-bold text-stone-900 leading-tight">
                  {plant.name}
                </h3>
              </div>
              <div className="flex justify-between items-end">
                <span className="font-mono font-bold text-green-800">
                  Rp{plant.price.toLocaleString("id-ID")}
                </span>
                <span className={`text-[10px] font-bold px-2 py-1 rounded-lg ${plant.stock > 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
                  Stok: {plant.stock}
                </span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-stone-50">
            <button onClick={() => onEdit(plant)} className="flex items-center justify-center gap-2 py-3 bg-stone-50 rounded-xl text-stone-600 text-xs font-bold active:bg-stone-100">
              <Pencil size={14} /> Edit
            </button>
            <button onClick={() => onDelete(plant.id)} className="flex items-center justify-center gap-2 py-3 bg-red-50/50 rounded-xl text-red-600 text-xs font-bold active:bg-red-100">
              <Trash2 size={14} /> Hapus
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}