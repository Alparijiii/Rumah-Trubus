import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { finishBuyerOrder } from "@/lib/services/orderService";

/* =====================
   PUT: BUYER FINISH ORDER
===================== */
export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: orderId } = await context.params;

  const guard = await requireAuth();
  if ("error" in guard) {
    return NextResponse.json({ message: guard.error }, { status: guard.status });
  }

  try {
    const result = await finishBuyerOrder(guard.supabase, orderId, guard.user.id);
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 400 });
  }
}
