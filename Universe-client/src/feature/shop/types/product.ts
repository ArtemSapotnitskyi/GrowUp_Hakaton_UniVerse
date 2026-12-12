export type ProductType = "sale" | "free" | "swap";

export type Product = {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  type: ProductType;
  condition: string;
  location: string;
  images: string[];
  seller: string;
  phone: string;
};