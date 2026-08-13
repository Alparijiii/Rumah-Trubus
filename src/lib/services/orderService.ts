import { SupabaseClient } from "@supabase/supabase-js";

export interface CreateOrderItemInput {
  plant_id: string;
  quantity: number;
}

export interface CreateOrderPayload {
  buyer_name: string;
  buyer_phone: string;
  buyer_address: string;
  items: CreateOrderItemInput[];
}

export async function createOrder(
  supabase: SupabaseClient,
  supabaseAdmin: SupabaseClient,
  userId: string,
  payload: CreateOrderPayload
) {
  const { buyer_name, buyer_phone, buyer_address, items } = payload;

  if (!buyer_name || !buyer_phone || !Array.isArray(items) || items.length === 0) {
    throw new Error("Payload tidak valid");
  }

  let totalPrice = 0;
  const snapshots: {
    plant_id: string;
    plant_name_snapshot: string;
    price_snapshot: number;
    quantity: number;
  }[] = [];

  for (const item of items) {
    const { plant_id, quantity } = item;
    if (!plant_id || quantity <= 0) {
      throw new Error("Item transaksi tidak valid");
    }

    const { data: plant } = await supabase
      .from("plants")
      .select("id, name, price, stock, is_active")
      .eq("id", plant_id)
      .single();

    if (!plant || !plant.is_active) {
      throw new Error(`Tanaman "${plant_id}" tidak ditemukan atau tidak aktif`);
    }

    if (plant.stock < quantity) {
      throw new Error(`Stok ${plant.name} tidak mencukupi (tersisa ${plant.stock})`);
    }

    totalPrice += plant.price * quantity;

    snapshots.push({
      plant_id,
      plant_name_snapshot: plant.name,
      price_snapshot: plant.price,
      quantity,
    });
  }

  // Atomic stock decrement via RPC
  const decrementedItems: { plant_id: string; quantity: number }[] = [];

  for (const s of snapshots) {
    const { error: rpcErr } = await supabaseAdmin.rpc("decrement_stock", {
      p_plant_id: s.plant_id,
      p_quantity: s.quantity,
    });

    if (rpcErr) {
      // Rollback
      for (const d of decrementedItems) {
        await supabaseAdmin.rpc("decrement_stock", {
          p_plant_id: d.plant_id,
          p_quantity: -d.quantity,
        });
      }
      throw new Error(`Gagal memotong stok ${s.plant_name_snapshot}: ${rpcErr.message}`);
    }

    decrementedItems.push({ plant_id: s.plant_id, quantity: s.quantity });
  }

  // Insert Order
  const { data: order, error: orderErr } = await supabaseAdmin
    .from("orders")
    .insert({
      user_id: userId,
      buyer_name,
      buyer_phone,
      buyer_address,
      status: "PENDING",
      total_price: totalPrice,
    })
    .select()
    .single();

  if (orderErr || !order) {
    for (const d of decrementedItems) {
      await supabaseAdmin.rpc("decrement_stock", {
        p_plant_id: d.plant_id,
        p_quantity: -d.quantity,
      });
    }
    throw new Error("Gagal membuat transaksi");
  }

  // Insert Order Items
  const orderItemsPayload = snapshots.map((s) => ({
    order_id: order.id,
    ...s,
  }));

  const { error: itemsErr } = await supabaseAdmin
    .from("order_items")
    .insert(orderItemsPayload);

  if (itemsErr) {
    throw new Error("Gagal membuat rincian barang transaksi");
  }

  const waOwnerPhone = process.env.NEXT_PUBLIC_OWNER_WA_NUMBER || "6285801110679";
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

  return {
    order_id: order.id,
    wa_url: `https://wa.me/${waOwnerPhone}?text=${waText}`,
  };
}

export async function getOrderDetail(
  supabase: SupabaseClient,
  orderId: string,
  userId: string,
  isOwner: boolean
) {
  let query = supabase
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
    .eq("id", orderId);

  if (!isOwner) {
    query = query.eq("user_id", userId);
  }

  const { data, error } = await query.single();

  if (error || !data) {
    throw new Error("Order tidak ditemukan atau akses ditolak");
  }

  return {
    ...data,
    order_items: data.order_items ?? [],
  };
}

export async function getBuyerOrders(supabase: SupabaseClient, userId: string) {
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
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return (data ?? []).map((o) => ({
    ...o,
    order_items: o.order_items ?? [],
  }));
}

export async function finishBuyerOrder(
  supabase: SupabaseClient,
  orderId: string,
  userId: string
) {
  const { data: order, error: oErr } = await supabase
    .from("orders")
    .select("id, status, user_id")
    .eq("id", orderId)
    .single();

  if (oErr || !order) {
    throw new Error("Order tidak ditemukan");
  }

  if (order.user_id !== userId) {
    throw new Error("Transaksi ini bukan milik Anda");
  }

  if (order.status !== "PROCESSED") {
    throw new Error("Status transaksi harus 'PROCESSED' untuk diselesaikan");
  }

  const { error: uErr } = await supabase
    .from("orders")
    .update({ status: "FINISHED" })
    .eq("id", orderId)
    .eq("user_id", userId)
    .eq("status", "PROCESSED");

  if (uErr) throw new Error(uErr.message);

  return { success: true, status: "FINISHED" };
}

export async function getOwnerPendingOrders(supabase: SupabaseClient) {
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

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getOwnerOrderHistory(supabase: SupabaseClient, sortAsc = false) {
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
    .in("status", ["APPROVED", "REJECTED", "PROCESSED", "FINISHED", "SUCCESS", "FAILED"])
    .order("decided_at", { ascending: sortAsc });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function updateOrderStatus(
  supabase: SupabaseClient,
  supabaseAdmin: SupabaseClient,
  orderId: string,
  targetStatus: string,
  decidedById: string
) {
  const validStatuses = ["PENDING", "APPROVED", "REJECTED", "PROCESSED", "FINISHED", "SUCCESS", "FAILED"];
  if (!validStatuses.includes(targetStatus)) {
    throw new Error("Status tidak valid");
  }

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
    throw new Error("Order tidak ditemukan");
  }

  // Handle status transitions & stock restorations
  if (targetStatus === "REJECTED" || targetStatus === "FAILED") {
    // If order was PENDING/APPROVED/PROCESSED, restore stock
    if (order.status !== "REJECTED" && order.status !== "FAILED") {
      for (const item of order.order_items ?? []) {
        await supabaseAdmin.rpc("decrement_stock", {
          p_plant_id: item.plant_id,
          p_quantity: -item.quantity, // Add back stock
        });
      }
    }
  }

  const { error: uErr } = await supabase
    .from("orders")
    .update({
      status: targetStatus,
      decided_at: new Date(),
      decided_by: decidedById,
    })
    .eq("id", orderId);

  if (uErr) throw new Error(uErr.message);

  return { success: true, status: targetStatus };
}
