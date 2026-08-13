import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { requireAuth } from "@/lib/auth";
import { createOrder, getOrderDetail } from "@/lib/services/orderService";
import { validateCreateOrderPayload } from "@/lib/validations";
import { errorResponse, successResponse, unauthorizedResponse, notFoundResponse } from "@/lib/apiResponse";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

/* =====================
   POST: CREATE ORDER (BUYER)
===================== */
export async function POST(req: Request) {
  const guard = await requireAuth();
  if ("error" in guard) {
    return unauthorizedResponse(guard.error);
  }

  try {
    const body = await req.json();
    const validation = validateCreateOrderPayload(body);

    if (!validation.valid) {
      return errorResponse(validation.error, 400);
    }

    const result = await createOrder(
      guard.supabase,
      supabaseAdmin,
      guard.user.id,
      validation.data
    );
    return successResponse(result, 201);
  } catch (error: any) {
    return errorResponse(error.message, 400);
  }
}

/* =====================
   GET: ORDER DETAIL (BY ID)
===================== */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!id) {
    return errorResponse("Order ID required", 400);
  }

  const guard = await requireAuth();
  if ("error" in guard) {
    return unauthorizedResponse(guard.error);
  }

  try {
    const isOwner = guard.profile?.role === "OWNER";
    const data = await getOrderDetail(guard.supabase, id, guard.user.id, isOwner);
    return successResponse(data);
  } catch (error: any) {
    return notFoundResponse(error.message);
  }
}