import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";

/* =====================
   OWNER GUARD
===================== */
type OwnerGuard =
  | { error: string; status: number }
  | { supabase: any; user: any };

async function requireOwner(): Promise<OwnerGuard> {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized", status: 401 };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "OWNER") {
    return { error: "Forbidden", status: 403 };
  }

  return { supabase, user };
}

/* =====================
   GET: PENDING ORDERS (OWNER)
===================== */
export async function GET() {
  console.log("[OWNER ORDERS] GET pending");

  const result = await requireOwner();

  if ("error" in result) {
    return NextResponse.json(
      { message: result.error },
      { status: result.status }
    );
  }

  const { supabase } = result;

  const { data, error } = await supabase
    .from("orders")
    .select(`
      id,
      buyer_name,
      buyer_phone,
      total_price,
      status,
      created_at
    `)
    .eq("status", "PENDING")
    .order("created_at", { ascending: true });

  if (error) {
    console.error("[OWNER ORDERS ERROR]", error);
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }

  // 🔒 NORMALISASI OUTPUT (ANTI UNDEFINED)
  return NextResponse.json(data ?? []);
}
