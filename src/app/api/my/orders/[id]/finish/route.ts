import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";

/* =====================
   PUT: BUYER FINISH ORDER
===================== */
export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: orderId } = await context.params;
  console.log("[BUYER FINISH ORDER] orderId:", orderId);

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

  /* =====================
     1. Verify order belongs to user and get current status
  ===================== */
  const { data: order, error: oErr } = await supabase
    .from("orders")
    .select("id, status, user_id")
    .eq("id", orderId)
    .single();

  if (oErr || !order) {
    console.error("[ORDER FETCH ERROR]", oErr);
    return NextResponse.json({ message: "Order not found" }, { status: 404 });
  }

  if (order.user_id !== user.id) {
    return NextResponse.json(
      { message: "Forbidden - Order doesn't belong to you" },
      { status: 403 }
    );
  }

  /* =====================
     2. Verify current status allows finishing
  ===================== */
  if (order.status !== "PROCESSED") {
    return NextResponse.json(
      { 
        message: "Pesanan tidak bisa diselesaikan. Status harus 'PROCESSED' untuk menyelesaikan pesanan.",
        currentStatus: order.status,
        requiredStatus: "PROCESSED"
      },
      { status: 400 }
    );
  }

  /* =====================
     3. Update status to FINISHED
  ===================== */
  const { error: uErr } = await supabase
    .from("orders")
    .update({
      status: "FINISHED",
    })
    .eq("id", orderId)
    .eq("user_id", user.id) // Double-check ownership
    .eq("status", "PROCESSED"); // Ensure status is still PROCESSED

  if (uErr) {
    console.error("[ORDER FINISH ERROR]", uErr);
    return NextResponse.json(
      { message: uErr.message },
      { status: 500 }
    );
  }

  console.log("[ORDER FINISHED]", orderId, "by user", user.id);
  return NextResponse.json({ 
    success: true, 
    message: "Order marked as finished",
    status: "FINISHED"
  });
}
