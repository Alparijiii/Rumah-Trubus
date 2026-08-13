import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";
import { requireOwner } from "@/lib/auth";
import {
  listPlants,
  createPlant,
  updatePlant,
  deletePlant,
} from "@/lib/services/plantService";

/* =====================
   GET: LIST PLANTS
===================== */
export async function GET(req: Request) {
  try {
    const supabase = await createSupabaseServer();
    const { searchParams } = new URL(req.url);
    const stockOnly = searchParams.get("stock_only") === "true";
    const plantId = searchParams.get("plant_id") || undefined;

    const data = await listPlants(supabase, stockOnly, plantId);
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

/* =====================
   POST: CREATE PLANT
===================== */
export async function POST(req: Request) {
  const guard = await requireOwner();
  if ("error" in guard) {
    return NextResponse.json({ message: guard.error }, { status: guard.status });
  }

  try {
    const body = await req.json();
    const result = await createPlant(guard.supabase, body);
    return NextResponse.json(
      { message: "Tanaman berhasil ditanam!", data: result },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 400 });
  }
}

/* =====================
   PUT: UPDATE PLANT
===================== */
export async function PUT(req: Request) {
  const guard = await requireOwner();
  if ("error" in guard) {
    return NextResponse.json({ message: guard.error }, { status: guard.status });
  }

  try {
    const body = await req.json();
    const result = await updatePlant(guard.supabase, body);
    return NextResponse.json({ message: "Data tanaman diperbarui!", data: result });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 400 });
  }
}

/* =====================
   DELETE: REMOVE PLANT
===================== */
export async function DELETE(req: Request) {
  const guard = await requireOwner();
  if ("error" in guard) {
    return NextResponse.json({ message: guard.error }, { status: guard.status });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ message: "ID tanaman diperlukan" }, { status: 400 });
  }

  try {
    await deletePlant(guard.supabase, id);
    return NextResponse.json({ success: true, message: "Tanaman berhasil dihapus!" });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
