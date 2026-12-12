
import type { Product, ProductType } from "../types/product";

export function getPriceLabel(product: Product): string {
  if (product.type === "free") {
    return "FREE";
  }

  if (product.type === "swap") {
    return "SWAP";
  }

  return `${product.price} Coins`;
}

export function getTypeLabel(type: ProductType): string {
  if (type === "sale") {
    return "Sell";
  }

  if (type === "free") {
    return "Free";
  }

  return "Swap";
}
