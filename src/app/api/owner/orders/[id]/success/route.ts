import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: orderId } = await context.params;
  console.log("[OWNER SUCCESS] orderId:", orderId);

  const supabase = await createSupabaseServer();

  /* =====================
     1. Ambil order + items
  ===================== */
  const { data: order, error: oErr } = await supabase
    .from("orders")
    .select(`
      id,
      status,
      order_items (
        plant_id,
        quantity
      )
    `)
    .eq("id", orderId)
    .single();

  if (oErr || !order) {
    console.error("[ORDER FETCH ERROR]", oErr);
    return NextResponse.json({ message: "Order not found" }, { status: 404 });
  }

  if (order.status !== "PENDING") {
    return NextResponse.json(
      { message: "Order is not pending" },
      { status: 400 }
    );
  }

  /* =====================
     2. Kurangi stok TANPA RPC
  ===================== */
  for (const item of order.order_items ?? []) {
    const { plant_id, quantity } = item;

    // Ambil stok saat ini
    const { data: plant, error: pErr } = await supabase
      .from("plants")
      .select("stock")
      .eq("id", plant_id)
      .single();

    if (pErr || !plant) {
      console.error("[PLANT FETCH ERROR]", pErr);
      return NextResponse.json(
        { message: "Plant not found" },
        { status: 400 }
      );
    }

    if (plant.stock < quantity) {
      return NextResponse.json(
        { message: "Stock not enough" },
        { status: 400 }
      );
    }

    // Update stok
    const { error: uStockErr } = await supabase
      .from("plants")
      .update({ stock: plant.stock - quantity })
      .eq("id", plant_id);

    if (uStockErr) {
      console.error("[STOCK UPDATE ERROR]", uStockErr);
      return NextResponse.json(
        { message: "Failed to update stock" },
        { status: 500 }
      );
    }
  }

  /* =====================
     3. Update status order
  ===================== */
  const { error: uErr } = await supabase
    .from("orders")
    .update({
      status: "SUCCESS",
      decided_at: new Date(),
    })
    .eq("id", orderId)
    .eq("status", "PENDING");

  if (uErr) {
    console.error("[ORDER UPDATE ERROR]", uErr);
    return NextResponse.json(
      { message: uErr.message },
      { status: 500 }
    );
  }

  console.log("[ORDER SUCCESS DONE]", orderId);
  return NextResponse.json({ success: true });
}
