import { SupabaseClient } from "@supabase/supabase-js";

export function normalizeCategory(name: string) {
  const trimmed = name.trim();
  const slug = trimmed
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "");
  const title = trimmed
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
  return { name: title, slug };
}

export async function listPlants(
  supabase: SupabaseClient,
  stockOnly?: boolean,
  plantId?: string
) {
  if (stockOnly && plantId) {
    const { data, error } = await supabase
      .from("plants")
      .select("stock")
      .eq("id", plantId)
      .single();

    if (error) throw new Error(error.message);
    return { stock: data?.stock || 0 };
  }

  const { data, error } = await supabase
    .from("plants")
    .select(`
      *,
      categories (id, name, slug),
      plant_images (id, image_url, is_primary)
    `)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data;
}

export async function createPlant(supabase: SupabaseClient, body: any) {
  const { name, slug, description, price, stock, category_name, images } = body;
  let finalCategoryId = null;

  if (category_name) {
    const { name: nName, slug: nSlug } = normalizeCategory(category_name);

    const { data: existingCat } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", nSlug)
      .single();

    if (existingCat) {
      finalCategoryId = existingCat.id;
    } else {
      const { data: newCat, error: createCatErr } = await supabase
        .from("categories")
        .insert({ name: nName, slug: nSlug })
        .select("id")
        .single();

      if (!createCatErr && newCat) {
        finalCategoryId = newCat.id;
      }
    }
  }

  const { data: plant, error: pErr } = await supabase
    .from("plants")
    .insert({
      name,
      slug,
      description,
      price,
      stock,
      category_id: finalCategoryId,
      image_url: images?.[0]?.image_url || null,
    })
    .select()
    .single();

  if (pErr) throw new Error(pErr.message);

  if (images?.length > 0) {
    const imgPayload = images.map((img: any) => ({
      plant_id: plant.id,
      image_url: img.image_url,
      is_primary: img.is_primary,
    }));
    await supabase.from("plant_images").insert(imgPayload);
  }

  return plant;
}

export async function updatePlant(supabase: SupabaseClient, body: any) {
  const { id, name, slug, description, price, stock, category_name, images, is_active } = body;
  let finalCategoryId = null;

  if (category_name) {
    const { name: nName, slug: nSlug } = normalizeCategory(category_name);

    const { data: existingCat } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", nSlug)
      .single();

    if (existingCat) {
      finalCategoryId = existingCat.id;
    } else {
      const { data: newCat, error: createCatErr } = await supabase
        .from("categories")
        .insert({ name: nName, slug: nSlug })
        .select("id")
        .single();

      if (!createCatErr && newCat) {
        finalCategoryId = newCat.id;
      }
    }
  }

  const updatePayload: any = {
    name,
    slug,
    description,
    price,
    stock,
    is_active,
    image_url: images?.[0]?.image_url,
  };

  if (category_name !== undefined) {
    updatePayload.category_id = finalCategoryId;
  }

  const { error: uErr } = await supabase
    .from("plants")
    .update(updatePayload)
    .eq("id", id);

  if (uErr) throw new Error(uErr.message);

  if (images && images.length > 0) {
    await supabase.from("plant_images").delete().eq("plant_id", id);
    const imgPayload = images.map((img: any) => ({
      plant_id: id,
      image_url: img.image_url,
      is_primary: img.is_primary,
    }));
    await supabase.from("plant_images").insert(imgPayload);
  }

  return { success: true };
}

export async function deletePlant(supabase: SupabaseClient, id: string) {
  const { data: images, error: imgFetchError } = await supabase
    .from("plant_images")
    .select("image_url")
    .eq("plant_id", id);

  if (imgFetchError) throw new Error(imgFetchError.message);

  if (images?.length) {
    const filePaths = images
      .map((img) => img.image_url?.split("/").pop())
      .filter(Boolean);

    const { error: storageError } = await supabase.storage
      .from("plants")
      .remove(filePaths as string[]);

    if (storageError) console.error("Storage cleanup error:", storageError.message);
  }

  const { error: imgDeleteError } = await supabase
    .from("plant_images")
    .delete()
    .eq("plant_id", id);

  if (imgDeleteError) throw new Error(imgDeleteError.message);

  const { error: plantDeleteError } = await supabase
    .from("plants")
    .delete()
    .eq("id", id);

  if (plantDeleteError) throw new Error(plantDeleteError.message);

  return { success: true };
}

export async function listCategories(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("name", { ascending: true });

  if (error) throw new Error(error.message);
  return data;
}
