// 1. Definisi Status Baru (Sesuai SQL tadi)
export type OrderStatus = "PENDING" | "APPROVED" | "REJECTED" | "PROCESSED" | "FINISHED";

export type OrderListItem = {
  id: string;
  buyer_name?: string;
  buyer_phone?: string;
  total_price: number;
  status: OrderStatus; // <-- Pakai tipe baru
  created_at: string;
};

export type OrderDetail = {
  id: string;
  status: OrderStatus; // <-- Pakai tipe baru
  total_price: number;
  created_at: string;
  buyer_name: string;
  buyer_phone: string;
  buyer_address: string | null;
  order_items: {
    plant_name_snapshot: string;
    price_snapshot: number;
    quantity: number;
  }[];
};