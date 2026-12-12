
import type { ProductType } from "./product";

export type ShopTab = "marketplace" | "myOffers";

export type ProductFilter = "all" | ProductType;

export type FilterOption = {
  label: string;
  value: ProductFilter;
};

export type ListingFormData = {
  title: string;
  description: string;
  category: string;
  type: ProductType;
  price: string;
  condition: string;
  location: string;
  phone: string;
  images: string[];
};

export type ModalState = {
  createListingVisible: boolean;
  productDetailsVisible: boolean;
  swapMatchesVisible: boolean;
  offerVisible: boolean;
};
