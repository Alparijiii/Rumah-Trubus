import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";

/* =====================
   HELPER: AUTH & ROLE
===================== */
async function requireOwner() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized", status: 401 };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "OWNER") return { error: "Forbidden", status: 403 };

  return { supabase };
}

// Helper Normalisasi
const normalizeCategory = (name: string) => {
  const trimmed = name.trim();
  const slug = trimmed.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');
  const title = trimmed.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
  return { name: title, slug };
};

/* =====================
   GET: LIST PLANTS
===================== */
export async function GET(req: Request) {
  const supabase = await createSupabaseServer();
  const { searchParams } = new URL(req.url);
  const stockOnly = searchParams.get("stock_only");
  const plantId = searchParams.get("plant_id");

  // Special case: hanya return stock untuk plant tertentu
  if (stockOnly === "true" && plantId) {
    const { data, error } = await supabase
      .from("plants")
      .select("stock")
      .eq("id", plantId)
      .single();

    if (error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }

    return NextResponse.json({ stock: data?.stock || 0 });
  }

  // Normal case: return list plants
  const { data, error } = await supabase
    .from("plants")
    .select(`
      *,
      categories (id, name, slug),
      plant_images (id, image_url, is_primary)
    `)
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ message: error.message }, { status: 500 });
  return NextResponse.json(data);
}

/* =====================
   POST: CREATE PLANT
===================== */
export async function POST(req: Request) {
  const { supabase, error, status } = await requireOwner();
  if (error || !supabase) return NextResponse.json({ message: error }, { status });

  const body = await req.json();
  // DEBUG LOG: Cek apa yang dikirim Frontend
  console.log("👉 [POST] Body Received:", body);

  const { name, slug, description, price, stock, category_name, images } = body;

  let finalCategoryId = null;

  // LOGIC CATEGORY YANG LEBIH AMAN (Cek dulu, baru bikin)
  if (category_name) {
    const { name: nName, slug: nSlug } = normalizeCategory(category_name);
    console.log("👉 [POST] Processing Category:", { nName, nSlug });

    // 1. Cek apakah kategori sudah ada?
    const { data: existingCat } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", nSlug)
      .single();

    if (existingCat) {
      console.log("✅ [POST] Kategori ditemukan:", existingCat.id);
      finalCategoryId = existingCat.id;
    } else {
      // 2. Kalau belum ada, bikin baru
      const { data: newCat, error: createCatErr } = await supabase
        .from("categories")
        .insert({ name: nName, slug: nSlug })
        .select("id")
        .single();
      
      if (createCatErr) {
        console.error("❌ [POST] Gagal buat kategori:", createCatErr.message);
      } else {
        console.log("✨ [POST] Kategori baru dibuat:", newCat.id);
        finalCategoryId = newCat.id;
      }
    }
  }

  // Insert Plant
  const { data: plant, error: pErr } = await supabase
    .from("plants")
    .insert({
      name, slug, description, price, stock,
      category_id: finalCategoryId, // Pastikan ini null atau UUID valid
      image_url: images?.[0]?.image_url || null
    })
    .select().single();

  if (pErr) {
    console.error("❌ [POST] Gagal tanam:", pErr.message);
    return NextResponse.json({ message: pErr.message }, { status: 400 });
  }

  // Insert Images
  if (images?.length > 0) {
    const imgPayload = images.map((img: any) => ({
      plant_id: plant.id,
      image_url: img.image_url,
      is_primary: img.is_primary
    }));
    await supabase.from("plant_images").insert(imgPayload);
  }

  return NextResponse.json({ message: "Tanaman berhasil ditanam!" }, { status: 201 });
}

/* =====================
   PUT: UPDATE PLANT
===================== */
export async function PUT(req: Request) {
  const { supabase, error, status } = await requireOwner();
  if (error || !supabase) return NextResponse.json({ message: error }, { status });

  const body = await req.json();
  // DEBUG LOG
  console.log("👉 [PUT] Body Received:", body);

  const { id, name, slug, description, price, stock, category_name, images, is_active } = body;

  let finalCategoryId = null;

  // LOGIC CATEGORY (Sama dengan POST)
  if (category_name) {
    const { name: nName, slug: nSlug } = normalizeCategory(category_name);
    
    // 1. Cek existing
    const { data: existingCat } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", nSlug)
      .single();

    if (existingCat) {
      finalCategoryId = existingCat.id;
    } else {
      // 2. Create new
      const { data: newCat, error: createCatErr } = await supabase
        .from("categories")
        .insert({ name: nName, slug: nSlug })
        .select("id")
        .single();
      
      if (createCatErr) {
        console.error("❌ [PUT] Gagal buat kategori:", createCatErr.message);
      } else {
        finalCategoryId = newCat?.id;
      }
    }
  }

  // Update Plant
  // Note: Kalau category_name kosong, kita biarkan category_id jadi null (atau hapus field ini kalau mau retain old value, tapi logic FE lu ngirim string kosong kalau dihapus)
  const updatePayload: any = {
    name, slug, description, price, stock, is_active,
    image_url: images?.[0]?.image_url
  };

  // Hanya update category_id jika user memang mengirim/mengubah kategori
  // Kalau finalCategoryId ada, update. Kalau user hapus text kategori, set null.
  if (category_name !== undefined) {
      updatePayload.category_id = finalCategoryId;
  }

  const { error: uErr } = await supabase
    .from("plants")
    .update(updatePayload)
    .eq("id", id);

  if (uErr) {
    console.error("❌ [PUT] Error update plant:", uErr.message);
    return NextResponse.json({ message: uErr.message }, { status: 400 });
  }

  // Sync Images
  if (images && images.length > 0) {
    await supabase.from("plant_images").delete().eq("plant_id", id);
    const imgPayload = images.map((img: any) => ({
      plant_id: id,
      image_url: img.image_url,
      is_primary: img.is_primary
    }));
    await supabase.from("plant_images").insert(imgPayload);
  }

  return NextResponse.json({ message: "Data tanaman diperbarui!" });
}

/* =====================
   DELETE: REMOVE EVERYTHING
===================== */
// export async function DELETE(req: Request) {
//   // ... Logic DELETE (sama seperti sebelumnya) ...
//   // Biar hemat tempat gue skip tulis ulang, pake yang dari chat sebelumnya aja
//   // Tapi pastikan requireOwner() dipanggil
//   const { supabase, error, status } = await requireOwner();
//   if (error || !supabase) return NextResponse.json({ message: error }, { status });

//   const { searchParams } = new URL(req.url);
//   const id = searchParams.get("id");
//   if (!id) return NextResponse.json({ message: "ID diperlukan" }, { status: 400 });

//   // Cleanup Images
//   const { data: images } = await supabase.from("plant_images").select("image_url").eq("plant_id", id);
//   if (images && images.length > 0) {
//     const filePaths = images.map(img => img.image_url.split('/').pop()); 
//     await supabase.storage.from("plants").remove(filePaths);
//   }

//   await supabase.from("plant_images").delete().eq("plant_id", id);
//   await supabase.from("plants").delete().eq("id", id);

//   return NextResponse.json({ message: "Dihapus bersih!" });
// }

export async function DELETE(req: Request) {
  const { supabase, error, status } = await requireOwner();
  if (error || !supabase) {
    return NextResponse.json({ message: error }, { status });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ message: "ID diperlukan" }, { status: 400 });
  }

  // 1️⃣ ambil images
  const { data: images, error: imgFetchError } = await supabase
    .from("plant_images")
    .select("image_url")
    .eq("plant_id", id);

  if (imgFetchError) {
    console.error("FETCH IMAGE ERROR", imgFetchError);
    return NextResponse.json({ message: imgFetchError.message }, { status: 500 });
  }

  // 2️⃣ hapus storage
  if (images?.length) {
    const filePaths = images
      .map(img => img.image_url?.split("/").pop())
      .filter(Boolean);

    const { error: storageError } = await supabase
      .storage
      .from("plants")
      .remove(filePaths);

    if (storageError) {
      console.error("STORAGE ERROR", storageError);
      return NextResponse.json({ message: storageError.message }, { status: 500 });
    }
  }

  // 3️⃣ delete plant_images
  const { error: imgDeleteError } = await supabase
    .from("plant_images")
    .delete()
    .eq("plant_id", id);

  if (imgDeleteError) {
    console.error("IMAGE DELETE ERROR", imgDeleteError);
    return NextResponse.json({ message: imgDeleteError.message }, { status: 500 });
  }

  // 4️⃣ delete plant
  const { error: plantDeleteError } = await supabase
    .from("plants")
    .delete()
    .eq("id", id);

  if (plantDeleteError) {
    console.error("PLANT DELETE ERROR", plantDeleteError);
    return NextResponse.json({ message: plantDeleteError.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
