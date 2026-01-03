import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";

/* =====================
   GET: BUYER ORDER HISTORY
===================== */
export async function GET() {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    );
  }

  const { data, error } = await supabase
    .from("orders")
    .select(`
      id,
      status,
      total_price,
      created_at,
      buyer_name,
      buyer_phone,
      buyer_address,
      order_items (
        plant_name_snapshot,
        quantity,
        price_snapshot
      )
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json(
    (data ?? []).map((o) => ({
      ...o,
      order_items: o.order_items ?? [],
    }))
  );
}