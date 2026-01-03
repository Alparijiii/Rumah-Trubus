import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";
import { createClient } from "@supabase/supabase-js";

/* =====================
   ADMIN CLIENT (BYPASS RLS)
===================== */
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

/* =====================
   OWNER AUTHENTICATION
===================== */
async function requireOwner() {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized", status: 401 };

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "OWNER")
    return { error: "Forbidden", status: 403 };

  return { supabase, user, profile };
}

/* =====================
   PUT: UPDATE ORDER STATUS
===================== */
export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: orderId } = await context.params;
  console.log("[PUT ORDER STATUS] orderId:", orderId);

  const result = await requireOwner();
  if ("error" in result) {
    return NextResponse.json(
      { message: result.error },
      { status: result.status }
    );
  }

  const { supabase, profile } = result;
  const body = await req.json();
  const { status } = body;

  // Validate status
  const validStatuses = ["PENDING", "APPROVED", "REJECTED", "PROCESSED", "FINISHED"];
  if (!validStatuses.includes(status)) {
    return NextResponse.json(
      { message: "Invalid status" },
      { status: 400 }
    );
  }

  /* =====================
     1. Get current order with items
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

  /* =====================
     2. Handle business logic per status transition
  ===================== */
  switch (status) {
    case "APPROVED":
      // Hanya boleh dari PENDING → APPROVED
      if (order.status !== "PENDING") {
        return NextResponse.json(
          { message: "Hanya bisa menyetujui pesanan dengan status PENDING" },
          { status: 400 }
        );
      }
      break;

    case "PROCESSED":
      // Hanya boleh dari APPROVED → PROCESSED
      if (order.status !== "APPROVED") {
        return NextResponse.json(
          { message: "Hanya bisa memproses pesanan yang sudah disetujui (APPROVED)" },
          { status: 400 }
        );
      }
      break;

    case "REJECTED":
      // Bisa dari PENDING → REJECTED (tolak pesanan)
      if (order.status !== "PENDING") {
        return NextResponse.json(
          { message: "Hanya bisa menolak pesanan dengan status PENDING" },
          { status: 400 }
        );
      }
      
      // Restore stock untuk rejected items
      for (const item of order.order_items ?? []) {
        const { plant_id, quantity } = item;

        // Get current stock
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

        // Restore stock using admin client to bypass RLS
        const { error: uStockErr } = await supabaseAdmin
          .from("plants")
          .update({ stock: plant.stock + quantity })
          .eq("id", plant_id);

        if (uStockErr) {
          console.error("[STOCK RESTORE ERROR]", uStockErr);
          return NextResponse.json(
            { message: "Failed to restore stock" },
            { status: 500 }
          );
        }
      }
      break;

    default:
      return NextResponse.json(
        { message: "Status tidak valid untuk owner" },
        { status: 400 }
      );
  }

  /* =====================
     3. Update order status
  ===================== */
  const updateData: any = {
    status,
    decided_at: new Date(),
    decided_by: profile.id,
  };

  const { error: uErr } = await supabase
    .from("orders")
    .update(updateData)
    .eq("id", orderId);

  if (uErr) {
    console.error("[ORDER UPDATE ERROR]", uErr);
    return NextResponse.json(
      { message: uErr.message },
      { status: 500 }
    );
  }

  console.log("[ORDER STATUS UPDATED]", orderId, "->", status);
  return NextResponse.json({ success: true, status });
}
