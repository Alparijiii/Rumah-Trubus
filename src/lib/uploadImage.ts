import { supabase } from "@/lib/supabase/client";

export async function uploadPlantImage(file: File) {
  if (!file || file.size === 0) {
    throw new Error("File kosong");
  }

  const ext = file.name.split(".").pop();
  const fileName = `${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage
    .from("plants")
    .upload(fileName, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type, // ⬅️ INI KRUSIAL
    });

  if (error) {
    console.error("UPLOAD ERROR:", error);
    throw error;
  }

  const { data } = supabase.storage
    .from("plants")
    .getPublicUrl(fileName);
    
  console.log({
    name: file.name,
    type: file.type,
    size: file.size,
    });

  return data.publicUrl;
}