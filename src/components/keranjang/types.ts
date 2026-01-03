export interface BuyerData {
  name: string;
  phone: string;
  address: string;
}

export interface CartItem {
  plant_id: string;
  quantity: number;
}

export interface PlantData {
  id: string;
  name: string;
  price: number;
  image_url?: string;
  categories?: { name: string };
}