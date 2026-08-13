import { NextResponse } from "next/server";
import { requireBuyer } from "@/lib/auth";
import { errorResponse, successResponse, unauthorizedResponse, notFoundResponse, serverErrorResponse } from "@/lib/apiResponse";

/* =====================
   GET: USER WISHLIST
===================== */
export async function GET() {
  const guard = await requireBuyer();
  if ("error" in guard) {
    return unauthorizedResponse(guard.error);
  }

  const { supabase, user } = guard;

  const { data: wishlist } = await supabase
    .from("wishlists")
    .select("id")
    .eq("user_id", user.id)
    .single();

  if (!wishlist) {
    return successResponse([]);
  }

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
    return serverErrorResponse(wErr.message);
  }

  return successResponse(data);
}

/* =====================
   POST: ADD TO WISHLIST
===================== */
export async function POST(req: Request) {
  const guard = await requireBuyer();
  if ("error" in guard) {
    return unauthorizedResponse(guard.error);
  }

  const { supabase, user } = guard;
  const { plant_id } = await req.json();

  if (!plant_id) {
    return errorResponse("plant_id is required", 400);
  }

  const { data: plant } = await supabase
    .from("plants")
    .select("id, is_active")
    .eq("id", plant_id)
    .single();

  if (!plant || !plant.is_active) {
    return notFoundResponse("Plant not found or inactive");
  }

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

    if (wErr) {
      return serverErrorResponse(wErr.message);
    }

    wishlist = newWishlist;
  }

  const { error: iErr } = await supabase
    .from("wishlist_items")
    .insert({
      wishlist_id: wishlist.id,
      plant_id,
    });

  if (iErr && !iErr.message.includes("duplicate")) {
    return serverErrorResponse(iErr.message);
  }

  return successResponse({
    success: true,
    message: "Plant added to wishlist",
  });
}

/* =====================
   DELETE: REMOVE FROM WISHLIST
===================== */
export async function DELETE(req: Request) {
  const guard = await requireBuyer();
  if ("error" in guard) {
    return unauthorizedResponse(guard.error);
  }

  const { supabase, user } = guard;
  const { searchParams } = new URL(req.url);
  const plant_id = searchParams.get("plant_id");

  if (!plant_id) {
    return errorResponse("plant_id is required", 400);
  }

  const { data: wishlist } = await supabase
    .from("wishlists")
    .select("id")
    .eq("user_id", user.id)
    .single();

  if (!wishlist) {
    return successResponse({
      success: true,
      message: "Plant not in wishlist",
    });
  }

  await supabase
    .from("wishlist_items")
    .delete()
    .eq("wishlist_id", wishlist.id)
    .eq("plant_id", plant_id);

  return successResponse({
    success: true,
    message: "Plant removed from wishlist",
  });
}
