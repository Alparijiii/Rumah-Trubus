"use client";

import { Pencil, Trash2, Image as ImageIcon } from "lucide-react";

interface PlantTableProps {
  plants: any[];
  onEdit: (plant: any) => void;
  onDelete: (id: string) => void;
}

export default function PlantTable({ plants, onEdit, onDelete }: PlantTableProps) {
  return (
    <div className="hidden md:block overflow-hidden rounded-3xl border border-stone-100 bg-white shadow-sm">
      <table className="w-full text-left">
        <thead>
          <tr className="bg-stone-50/80 text-[10px] font-bold uppercase tracking-widest text-stone-400 border-b border-stone-100">
            <th className="px-6 py-5">Tanaman</th>
            <th className="px-6 py-5">Kategori</th>
            <th className="px-6 py-5 text-right">Mahar</th>
            <th className="px-6 py-5 text-center">Stok</th>
            <th className="px-6 py-5 text-center">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-50">
          {plants.map((plant) => (
            <tr key={plant.id} className="group hover:bg-stone-50/50 transition-colors">
              <td className="px-6 py-4">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-stone-100 border">
                    {plant.image_url ? (
                      <img src={plant.image_url} className="h-full w-full object-cover" alt={plant.name} />
                    ) : (
                      <ImageIcon size={20} className="m-auto mt-3 text-stone-300" />
                    )}
                  </div>
                  <span className="font-serif font-bold text-stone-800">{plant.name}</span>
                </div>
              </td>
              <td className="px-6 py-4">
                <span className="text-[10px] font-bold uppercase text-stone-500 bg-stone-100 px-2 py-1 rounded-md">
                  {plant.categories?.name || "Umum"}
                </span>
              </td>
              <td className="px-6 py-4 text-right font-mono font-bold text-stone-700">
                Rp{plant.price.toLocaleString("id-ID")}
              </td>
              <td className="px-6 py-4 text-center">
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${plant.stock > 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
                  {plant.stock}
                </span>
              </td>
              <td className="px-6 py-4">
                <div className="flex justify-center gap-2">
                  <button onClick={() => onEdit(plant)} className="p-2 hover:bg-green-50 rounded-lg text-stone-400 hover:text-green-700 transition-colors">
                    <Pencil size={16} />
                  </button>
                  <button onClick={() => onDelete(plant.id)} className="p-2 hover:bg-red-50 rounded-lg text-stone-400 hover:text-red-600 transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}