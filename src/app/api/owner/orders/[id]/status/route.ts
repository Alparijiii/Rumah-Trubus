import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { requireOwner } from "@/lib/auth";
import { updateOrderStatus } from "@/lib/services/orderService";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: orderId } = await context.params;

  const guard = await requireOwner();
  if ("error" in guard) {
    return NextResponse.json({ message: guard.error }, { status: guard.status });
  }

  try {
    const body = await req.json();
    const { status } = body;

    const result = await updateOrderStatus(
      guard.supabase,
      supabaseAdmin,
      orderId,
      status,
      guard.profile.id
    );

    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 400 });
  }
}
