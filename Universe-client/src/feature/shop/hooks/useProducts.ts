
import { useMemo, useState } from "react";

import { initialProducts } from "../data/initialProducts";
import type { Product } from "../types/product";
import {
    getMyProducts,
    getSwapProducts,
} from "../utils/productHelpers";

export default function useProducts() {
  const [products, setProducts] = useState<Product[]>(initialProducts);

  const myProducts = useMemo(
    () => getMyProducts(products),
    [products]
  );

  const swapProducts = useMemo(
    () => getSwapProducts(products),
    [products]
  );

  const addProduct = (product: Product) => {
    setProducts((currentProducts) => [
      product,
      ...currentProducts,
    ]);
  };

  return {
    products,
    setProducts,
    addProduct,
    myProducts,
    swapProducts,
  };
}
