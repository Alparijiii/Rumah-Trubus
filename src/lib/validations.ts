export interface CreateOrderItemInput {
  plant_id: string;
  quantity: number;
}

export interface CreateOrderInput {
  buyer_name: string;
  buyer_phone: string;
  buyer_address: string;
  items: CreateOrderItemInput[];
}

export interface CreatePlantInput {
  name: string;
  slug?: string;
  description?: string;
  price: number;
  stock: number;
  category_name?: string;
  images?: Array<{ image_url: string; is_primary?: boolean }>;
}

export interface UpdatePlantInput extends CreatePlantInput {
  id: string;
  is_active?: boolean;
}

export interface UpdateOrderStatusInput {
  status: "PENDING" | "APPROVED" | "REJECTED" | "PROCESSED" | "FINISHED" | "SUCCESS" | "FAILED";
}

/**
 * Validates Order Creation Payload
 */
export function validateCreateOrderPayload(data: any): { valid: true; data: CreateOrderInput } | { valid: false; error: string } {
  if (!data || typeof data !== "object") {
    return { valid: false, error: "Payload harus berupa objek JSON" };
  }

  const { buyer_name, buyer_phone, buyer_address, items } = data;

  if (!buyer_name || typeof buyer_name !== "string" || buyer_name.trim().length < 2) {
    return { valid: false, error: "buyer_name minimal 2 karakter" };
  }

  if (!buyer_phone || typeof buyer_phone !== "string" || buyer_phone.trim().length < 6) {
    return { valid: false, error: "buyer_phone tidak valid (minimal 6 karakter)" };
  }

  if (!buyer_address || typeof buyer_address !== "string" || buyer_address.trim().length < 3) {
    return { valid: false, error: "buyer_address minimal 3 karakter" };
  }

  if (!Array.isArray(items) || items.length === 0) {
    return { valid: false, error: "items wajib berupa array non-kosong" };
  }

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (!item.plant_id || typeof item.plant_id !== "string") {
      return { valid: false, error: `Item pada indeks ${i} tidak memiliki plant_id yang valid` };
    }
    if (typeof item.quantity !== "number" || item.quantity <= 0 || !Number.isInteger(item.quantity)) {
      return { valid: false, error: `Item "${item.plant_id}" memiliki quantity tidak valid (harus integer > 0)` };
    }
  }

  return {
    valid: true,
    data: {
      buyer_name: buyer_name.trim(),
      buyer_phone: buyer_phone.trim(),
      buyer_address: buyer_address.trim(),
      items: items.map((i: any) => ({ plant_id: String(i.plant_id), quantity: Number(i.quantity) })),
    },
  };
}

/**
 * Validates Plant Creation Payload
 */
export function validateCreatePlantPayload(data: any): { valid: true; data: CreatePlantInput } | { valid: false; error: string } {
  if (!data || typeof data !== "object") {
    return { valid: false, error: "Payload harus berupa objek JSON" };
  }

  const { name, price, stock } = data;

  if (!name || typeof name !== "string" || name.trim().length < 2) {
    return { valid: false, error: "Nama tanaman minimal 2 karakter" };
  }

  if (typeof price !== "number" || price < 0) {
    return { valid: false, error: "Harga tanaman tidak valid" };
  }

  if (typeof stock !== "number" || stock < 0 || !Number.isInteger(stock)) {
    return { valid: false, error: "Stok tanaman tidak valid (harus integer >= 0)" };
  }

  return { valid: true, data };
}

/**
 * Validates Order Status Update Payload
 */
export function validateUpdateOrderStatusPayload(data: any): { valid: true; status: UpdateOrderStatusInput["status"] } | { valid: false; error: string } {
  if (!data || typeof data !== "object") {
    return { valid: false, error: "Payload harus berupa objek JSON" };
  }

  const validStatuses = ["PENDING", "APPROVED", "REJECTED", "PROCESSED", "FINISHED", "SUCCESS", "FAILED"];
  if (!data.status || !validStatuses.includes(data.status)) {
    return { valid: false, error: `Status '${data.status}' tidak valid. Pilihan: ${validStatuses.join(", ")}` };
  }

  return { valid: true, status: data.status };
}
