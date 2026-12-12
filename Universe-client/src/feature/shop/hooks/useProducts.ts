
import { useEffect, useMemo, useState } from "react";

import {
  createProduct,
  deleteProduct,
  getProducts,
  type CreateProductRequest,
} from "../../../services/shop.service";
import { getCurrentUser } from "../../../services/auth.service";
import type { Product } from "../types/product";
import {
  getMyProducts,
  getSwapProducts,
} from "../utils/productHelpers";

export default function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const [data, currentUser] = await Promise.all([
          getProducts(),
          getCurrentUser(),
        ]);
        setProducts(data);
        setCurrentUserId(currentUser.id);
      } catch {
        setError("Failed to load products.");
      } finally {
        setIsLoading(false);
      }
    };

    loadProducts();
  }, []);

  const myProducts = useMemo(
    () => getMyProducts(products, currentUserId),
    [products, currentUserId]
  );

  const swapProducts = useMemo(
    () => getSwapProducts(products, currentUserId),
    [products, currentUserId]
  );

  const addProduct = async (
    request: CreateProductRequest
  ): Promise<Product> => {
    try {
      setIsCreating(true);

      const newProduct = await createProduct(request);

      setProducts((currentProducts) => [
        newProduct,
        ...currentProducts,
      ]);

      return newProduct;
    } finally {
      setIsCreating(false);
    }
  };

  const removeProduct = async (productId: string): Promise<void> => {
    await deleteProduct(productId);
    setProducts((currentProducts) =>
      currentProducts.filter((product) => product.id !== productId)
    );
  };

  return {
    products,
    setProducts,
    addProduct,
    removeProduct,
    myProducts,
    swapProducts,
    currentUserId,
    isLoading,
    isCreating,
    error,
  };
}
