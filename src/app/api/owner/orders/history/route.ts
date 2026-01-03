import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";

async function requireOwner() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized", status: 401 };

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "OWNER")
    return { error: "Forbidden", status: 403 };

  return { supabase };
}

export async function GET(req: Request) {
  const guard = await requireOwner();
  if ("error" in guard) {
    return NextResponse.json(
      { message: guard.error },
      { status: guard.status }
    );
  }

  const { supabase } = guard;
  const { searchParams } = new URL(req.url);
  const sort = searchParams.get("sort") === "asc" ? "asc" : "desc";

  const { data, error } = await supabase
    .from("orders")
    .select(`
      id,
      buyer_name,
      buyer_phone,
      total_price,
      status,
      created_at,
      decided_at
    `)
    .in("status", ["APPROVED", "REJECTED", "PROCESSED", "FINISHED"])
    .order("decided_at", { ascending: sort === "asc" });

  if (error) {
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json(data ?? []);
}
