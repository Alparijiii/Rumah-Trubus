import { NextResponse } from "next/server";
import { requireOwner } from "@/lib/auth";
import { getOwnerPendingOrders } from "@/lib/services/orderService";

/* =====================
   GET: PENDING ORDERS (OWNER)
===================== */
export async function GET() {
  const guard = await requireOwner();
  if ("error" in guard) {
    return NextResponse.json({ message: guard.error }, { status: guard.status });
  }

  try {
    const data = await getOwnerPendingOrders(guard.supabase);
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
