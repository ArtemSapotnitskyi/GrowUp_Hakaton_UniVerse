
import type { NotificationVariant } from "@/components/ui/NotificationBanner/NotificationBanner";

export type ProductType = "sale" | "free" | "swap";

export type ShopTab = "marketplace" | "myOffers";

export type ProductFilter = "all" | ProductType;

export interface ProductImageInfo {
  id: string;
  imageUrl: string;
  displayOrder: number;
}

export interface Product {
  id: string;
  sellerId?: string;
  title: string;
  description: string;
  category: string;
  price: number;
  type: ProductType;
  condition: string;
  location: string;
  images: string[];
  imageDetails?: ProductImageInfo[];
  seller: string;
  sellerAvatarUrl?: string | null;
  phone: string;
  createdAt?: string;
}

export interface FilterOption {
  label: string;
  value: ProductFilter;
}

export interface ListingImage {
  uri: string;
  fileName: string | null;
  mimeType: string | null;
}

export interface ListingFormData {
  title: string;
  description: string;
  category: string;
  type: ProductType;
  price: string;
  condition: string;
  location: string;
  phone: string;
  images: ListingImage[];
}

export interface CreateProductPayload {
  title: string;
  description: string;
  category: string;
  type: ProductType;
  price: number;
  condition: string;
  location: string;
  phone: string;
}

export type UpdateProductPayload = CreateProductPayload;

export interface ValidationResult {
  isValid: boolean;
  errorTitle: string | null;
  errorMessage: string | null;
}

export interface ShopModalBanner {
  id: number;
  title: string;
  message: string;
  variant?: NotificationVariant;
}
