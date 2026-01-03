import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";

/* =====================
   HELPER: AUTH BUYER
===================== */
async function requireBuyer() {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized", status: 401 };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "BUYER")
    return { error: "Forbidden", status: 403 };

  return { supabase, user };
}

/* =====================
   GET: USER WISHLIST
===================== */
export async function GET() {
  const { supabase, user, error, status } = await requireBuyer();
  if (error || !supabase || !user)
    return NextResponse.json({ message: error }, { status });

  // Ambil wishlist user
  const { data: wishlist } = await supabase
    .from("wishlists")
    .select("id")
    .eq("user_id", user.id)
    .single();

  if (!wishlist) {
    return NextResponse.json([]);
  }

  // Ambil item wishlist + data plant
  const { data, error: wErr } = await supabase
    .from("wishlist_items")
    .select(`
      id,
      plants (
        id,
        name,
        slug,
        price,
        stock,
        is_active,
        plant_images (image_url, is_primary)
      )
    `)
    .eq("wishlist_id", wishlist.id);

  if (wErr) {
    return NextResponse.json(
      { message: wErr.message },
      { status: 500 }
    );
  }

  return NextResponse.json(data);
}

/* =====================
   POST: ADD TO WISHLIST
===================== */
export async function POST(req: Request) {
  const { supabase, user, error, status } = await requireBuyer();
  if (error || !supabase || !user)
    return NextResponse.json({ message: error }, { status });

  const { plant_id } = await req.json();
  if (!plant_id)
    return NextResponse.json(
      { message: "plant_id is required" },
      { status: 400 }
    );

  // Validasi plant
  const { data: plant } = await supabase
    .from("plants")
    .select("id, is_active")
    .eq("id", plant_id)
    .single();

  if (!plant || !plant.is_active)
    return NextResponse.json(
      { message: "Plant not found or inactive" },
      { status: 404 }
    );

  // Ambil atau buat wishlist
  let { data: wishlist } = await supabase
    .from("wishlists")
    .select("id")
    .eq("user_id", user.id)
    .single();

  if (!wishlist) {
    const { data: newWishlist, error: wErr } = await supabase
      .from("wishlists")
      .insert({ user_id: user.id })
      .select("id")
      .single();

    if (wErr)
      return NextResponse.json(
        { message: wErr.message },
        { status: 500 }
      );

    wishlist = newWishlist;
  }

  // Insert item (idempotent)
  const { error: iErr } = await supabase
    .from("wishlist_items")
    .insert({
      wishlist_id: wishlist.id,
      plant_id,
    });

  // Ignore duplicate error (unique constraint)
  if (iErr && !iErr.message.includes("duplicate")) {
    return NextResponse.json(
      { message: iErr.message },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    message: "Plant added to wishlist",
  });
}

/* =====================
   DELETE: REMOVE FROM WISHLIST
===================== */
export async function DELETE(req: Request) {
  const { supabase, user, error, status } = await requireBuyer();
  if (error || !supabase || !user)
    return NextResponse.json({ message: error }, { status });

  const { searchParams } = new URL(req.url);
  const plant_id = searchParams.get("plant_id");

  if (!plant_id)
    return NextResponse.json(
      { message: "plant_id is required" },
      { status: 400 }
    );

  const { data: wishlist } = await supabase
    .from("wishlists")
    .select("id")
    .eq("user_id", user.id)
    .single();

  if (!wishlist) {
    return NextResponse.json({
      success: true,
      message: "Plant not in wishlist",
    });
  }

  await supabase
    .from("wishlist_items")
    .delete()
    .eq("wishlist_id", wishlist.id)
    .eq("plant_id", plant_id);

  return NextResponse.json({
    success: true,
    message: "Plant removed from wishlist",
  });
}
