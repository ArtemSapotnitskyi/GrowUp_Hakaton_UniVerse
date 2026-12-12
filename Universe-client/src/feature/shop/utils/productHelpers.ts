
import type { Product } from "../types/product";

export function getMyProducts(products: Product[]): Product[] {
  return products.filter(
    (product) => product.seller === "You"
  );
}

export function getSwapProducts(products: Product[]): Product[] {
  return products.filter(
    (product) =>
      product.type === "swap" && product.seller !== "You"
  );
}

export function getProductById(
  products: Product[],
  productId: number
): Product | null {
  return (
    products.find((product) => product.id === productId) ?? null
  );
}
