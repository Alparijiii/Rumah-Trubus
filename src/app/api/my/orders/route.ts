import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getBuyerOrders } from "@/lib/services/orderService";

/* =====================
   GET: BUYER ORDER HISTORY
===================== */
export async function GET() {
  const guard = await requireAuth();
  if ("error" in guard) {
    return NextResponse.json({ message: guard.error }, { status: guard.status });
  }

  try {
    const data = await getBuyerOrders(guard.supabase, guard.user.id);
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}