// components/kebun/ProductCard.tsx
"use client";

import { ArrowUpRight } from "lucide-react";

export default function ProductCard({
  plant,
  actionLabel,
  onAction,
}: any) {
  return (
    <div className="rounded-2xl border bg-white p-4">
      <h3 className="font-serif text-lg">{plant.name}</h3>
      <p className="text-sm text-stone-500">{plant.category}</p>
      <p className="mt-2 font-bold">
        Rp{plant.price.toLocaleString("id-ID")}
      </p>

      <button
        onClick={onAction}
        className="mt-4 flex items-center gap-2 text-green-800"
      >
        {actionLabel}
        <ArrowUpRight size={16} />
      </button>
    </div>
  );
}
