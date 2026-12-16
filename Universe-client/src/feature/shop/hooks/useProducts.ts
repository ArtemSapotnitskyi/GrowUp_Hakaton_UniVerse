
import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useRef, useState } from "react";

import { getShopErrorMessage, shopService } from "@/services/shop.service";
import { userStorage } from "@/services/storage/userStorage";

import type {
  CreateProductPayload,
  Product,
  UpdateProductPayload,
} from "../types";

import { getMyProducts, getSwapProducts } from "../utils/shopHelpers";

export default function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isLoadingRef = useRef(false);
  const isCreatingRef = useRef(false);

  const syncProducts = useCallback(
    async (options?: { isActive?: () => boolean }) => {
      if (isLoadingRef.current) return;

      isLoadingRef.current = true;

      const canUpdate = () =>
        options?.isActive ? options.isActive() : true;

      try {
        const [productsRes, userRes] = await Promise.allSettled([
          shopService.getProducts(),
          userStorage.getUser(),
        ]);

        if (!canUpdate()) return;

        if (userRes.status === "fulfilled") {
          setCurrentUserId(userRes.value?.id ?? null);
        }

        if (productsRes.status === "fulfilled") {
          setProducts(productsRes.value);
          setError(null);
        } else {
          setError(getShopErrorMessage(productsRes.reason));
        }
      } finally {
        isLoadingRef.current = false;

        if (canUpdate()) {
          setIsInitialLoading(false);
        }
      }
    },
    [],
  );

  useFocusEffect(
    useCallback(() => {
      let active = true;

      void syncProducts({ isActive: () => active });

      return () => {
        active = false;
      };
    }, [syncProducts]),
  );

  const refreshProducts = useCallback(async () => {
    setIsRefreshing(true);

    try {
      await syncProducts();
    } finally {
      setIsRefreshing(false);
    }
  }, [syncProducts]);

  const myProducts = useMemo(
    () => getMyProducts(products, currentUserId),
    [products, currentUserId],
  );

  const swapProducts = useMemo(
    () => getSwapProducts(products, currentUserId),
    [products, currentUserId],
  );

  const addProduct = useCallback(
    async (payload: CreateProductPayload): Promise<Product> => {
      if (isCreatingRef.current) {
        throw new Error("A listing is already being published.");
      }

      isCreatingRef.current = true;
      setIsCreating(true);

      try {
        const created = await shopService.createProduct(payload);

        setProducts((current) => [created, ...current]);

        return created;
      } finally {
        isCreatingRef.current = false;
        setIsCreating(false);
      }
    },
    [],
  );

  const updateProduct = useCallback(
    async (
      productId: string,
      payload: UpdateProductPayload,
    ): Promise<Product> => {
      const updated = await shopService.updateProduct(productId, payload);

      setProducts((current) =>
        current.map((product) =>
          product.id === productId ? updated : product,
        ),
      );

      return updated;
    },
    [],
  );

  const updateProductImages = useCallback(
    (productId: string, images: string[]) => {
      setProducts((current) =>
        current.map((product) => {
          if (product.id !== productId) return product;

          const imageDetails = (product.imageDetails ?? []).filter(
            (image) => images.includes(image.imageUrl),
          );

          return {
            ...product,
            images,
            imageDetails,
          };
        }),
      );
    },
    [],
  );

  const deleteProductImage = useCallback(
    async (productId: string, imageId: string): Promise<void> => {
      await shopService.deleteProductImage(productId, imageId);

      setProducts((current) =>
        current.map((product) => {
          if (product.id !== productId) return product;

          const deletedImage = product.imageDetails?.find(
            (image) => image.id === imageId,
          );

          return {
            ...product,
            images: deletedImage
              ? product.images.filter(
                  (url) => url !== deletedImage.imageUrl,
                )
              : product.images,
            imageDetails: (product.imageDetails ?? []).filter(
              (image) => image.id !== imageId,
            ),
          };
        }),
      );
    },
    [],
  );

  const removeProduct = useCallback(
    async (productId: string): Promise<void> => {
      await shopService.deleteProduct(productId);

      setProducts((current) =>
        current.filter((product) => product.id !== productId),
      );
    },
    [],
  );

  return {
    products,
    myProducts,
    swapProducts,
    currentUserId,
    isLoading: isInitialLoading,
    isRefreshing,
    isCreating,
    error,
    refreshProducts,
    addProduct,
    updateProduct,
    updateProductImages,
    deleteProductImage,
    removeProduct,
  };
}
