import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";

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

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: orderId } = await context.params;
  console.log("[OWNER FAILED]", orderId);

  const result = await requireOwner();
  if ("error" in result) {
    return NextResponse.json(
      { message: result.error },
      { status: result.status }
    );
  }

  const { supabase, profile } = result;

  const { error } = await supabase
    .from("orders")
    .update({
      status: "FAILED",
      decided_at: new Date(),
      decided_by: profile.id,
    })
    .eq("id", orderId)
    .eq("status", "PENDING");

  if (error) {
    console.error("[FAILED ERROR]", error);
    return NextResponse.json(
      { message: error.message },
      { status: 400 }
    );
  }

  return NextResponse.json({ success: true });
}
