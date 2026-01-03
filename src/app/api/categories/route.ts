import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createSupabaseServer();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("name", { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

// Helper untuk normalisasi nama kategori
export function normalizeCategory(name: string) {
  const trimmed = name.trim();
  const slug = trimmed.toLowerCase().replace(/\s+/g, '-');
  // Title Case: "tanaman buah" -> "Tanaman Buah"
  const title = trimmed.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
  return { name: title, slug };
}