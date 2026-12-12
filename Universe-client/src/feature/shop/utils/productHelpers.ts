
import type { Product } from "../types/product";

export function getMyProducts(
  products: Product[],
  currentUserId: string | null
): Product[] {
  return products.filter(
    (product) =>
      product.sellerId === currentUserId ||
      (!product.sellerId && product.seller === "You")
  );
}

export function getSwapProducts(
  products: Product[],
  currentUserId: string | null
): Product[] {
  return products.filter(
    (product) =>
      product.type === "swap" &&
      product.sellerId !== currentUserId &&
      (product.sellerId !== undefined || product.seller !== "You")
  );
}

export function getProductById(
  products: Product[],
  productId: string
): Product | null {
  return (
    products.find((product) => product.id === productId) ?? null
  );
}
