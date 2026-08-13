import { NextResponse } from "next/server";
import { requireOwner } from "@/lib/auth";
import { getOwnerOrderHistory } from "@/lib/services/orderService";

export async function GET(req: Request) {
  const guard = await requireOwner();
  if ("error" in guard) {
    return NextResponse.json({ message: guard.error }, { status: guard.status });
  }

  const { searchParams } = new URL(req.url);
  const sortAsc = searchParams.get("sort") === "asc";

  try {
    const data = await getOwnerOrderHistory(guard.supabase, sortAsc);
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
