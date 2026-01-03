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
   POST: CREATE ORDER (BUYER)
===================== */
export async function POST(req: Request) {
  console.log("[POST /api/orders] start");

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

  const body = await req.json();
  const { buyer_name, buyer_phone, buyer_address, items } = body;

  if (!buyer_name || !buyer_phone || !Array.isArray(items) || items.length === 0) {
    return NextResponse.json(
      { message: "Invalid payload" },
      { status: 400 }
    );
  }

  let totalPrice = 0;
  const snapshots: {
    plant_id: string;
    plant_name_snapshot: string;
    price_snapshot: number;
    quantity: number;
  }[] = [];

  const stockUpdates: { id: string; stock: number }[] = [];

  /* =====================
     VALIDATE ITEMS & SNAPSHOT
  ===================== */
  for (const item of items) {
    const { plant_id, quantity } = item;

    if (!plant_id || quantity <= 0) {
      return NextResponse.json(
        { message: "Invalid item payload" },
        { status: 400 }
      );
    }

    const { data: plant } = await supabase
      .from("plants")
      .select("id, name, price, stock, is_active")
      .eq("id", plant_id)
      .single();

    if (!plant || !plant.is_active) {
      return NextResponse.json(
        { message: "Plant not found or inactive" },
        { status: 404 }
      );
    }

    if (plant.stock < quantity) {
      return NextResponse.json(
        { message: `Stok ${plant.name} tidak cukup` },
        { status: 400 }
      );
    }

    totalPrice += plant.price * quantity;

    snapshots.push({
      plant_id,
      plant_name_snapshot: plant.name,
      price_snapshot: plant.price,
      quantity,
    });

    stockUpdates.push({
      id: plant.id,
      stock: plant.stock - quantity,
    });
  }

  /* =====================
     INSERT ORDER
  ===================== */
  const { data: order, error: orderErr } = await supabaseAdmin
    .from("orders")
    .insert({
      user_id: user.id,
      buyer_name,
      buyer_phone,
      buyer_address,
      status: "PENDING",
      total_price: totalPrice,
    })
    .select()
    .single();

  if (orderErr || !order) {
    console.error("[ORDER ERROR]", orderErr);
    return NextResponse.json(
      { message: "Failed to create order" },
      { status: 500 }
    );
  }

  /* =====================
     INSERT ORDER ITEMS
  ===================== */
  const orderItemsPayload = snapshots.map((s) => ({
    order_id: order.id,
    ...s,
  }));

  const { error: itemsErr } = await supabaseAdmin
    .from("order_items")
    .insert(orderItemsPayload);

  if (itemsErr) {
    console.error("[ORDER ITEMS ERROR]", itemsErr);
    return NextResponse.json(
      { message: "Failed to create order items" },
      { status: 500 }
    );
  }

  /* =====================
     UPDATE STOCK
  ===================== */
  for (const p of stockUpdates) {
    await supabaseAdmin
      .from("plants")
      .update({ stock: p.stock })
      .eq("id", p.id);
  }

  /* =====================
     WHATSAPP LINK
  ===================== */
  const waText = encodeURIComponent(
    `Halo Pak, saya ingin memesan.\n\n` +
      snapshots
        .map(
          (i) =>
            `- ${i.plant_name_snapshot} x${i.quantity} = Rp${(
              i.price_snapshot * i.quantity
            ).toLocaleString("id-ID")}`
        )
        .join("\n") +
      `\n\nTotal: Rp${totalPrice.toLocaleString("id-ID")}`
  );

  return NextResponse.json({
    order_id: order.id,
    wa_url: `https://wa.me/6285801110679?text=${waText}`,
  });
}

/* =====================
   GET: ORDER DETAIL (BY ID)
===================== */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json(
      { message: "Order id required" },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServer();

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
        price_snapshot,
        quantity
      )
    `)
    .eq("id", id)
    .single();

  if (error || !data) {
    return NextResponse.json(
      { message: "Order not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    ...data,
    order_items: data.order_items ?? [],
  });
}