import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";
import { listCategories, normalizeCategory } from "@/lib/services/plantService";

export async function GET() {
  try {
    const supabase = await createSupabaseServer();
    const data = await listCategories(supabase);
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export { normalizeCategory };