
import axios from "axios";

import type {
  CreateProductPayload,
  ListingImage,
  Product,
  ProductType,
  UpdateProductPayload,
} from "@/feature/shop/types";

import { API_BASE_URL, apiClient } from "./apiClient";

interface BackendProductImage {
  id: string;
  imageUrl: string;
  displayOrder: number;
}

interface BackendProduct {
  id: string;
  sellerId: string;
  title: string;
  description: string;
  category: string;
  type: string;
  price: number;
  condition: string;
  location: string;
  phone: string;
  seller: string;
  sellerAvatarUrl: string | null;
  images: BackendProductImage[] | null;
  createdAt: string;
}

const MIME_BY_EXTENSION: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

const EXTENSION_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function resolveImageUrl(imageUrl: string): string {
  if (!imageUrl) return "";

  if (/^https?:\/\//i.test(imageUrl)) {
    return imageUrl;
  }

  const apiOrigin = API_BASE_URL.replace(/\/api\/?$/, "");

  if (!apiOrigin) {
    throw new Error("API base URL is not configured.");
  }

  return `${apiOrigin}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
}

function normalizeProductType(raw: string): ProductType {
  const lower = raw.toLowerCase();

  if (lower === "free" || lower === "swap") {
    return lower;
  }

  return "sale";
}

function mapProduct(product: BackendProduct): Product {
  const sortedImages = [...(product.images ?? [])].sort(
    (a, b) => a.displayOrder - b.displayOrder,
  );

  const imageDetails = sortedImages
    .map((image) => ({
      id: image.id,
      imageUrl: resolveImageUrl(image.imageUrl),
      displayOrder: image.displayOrder,
    }))
    .filter((image) => Boolean(image.imageUrl));

  return {
    id: product.id,
    sellerId: product.sellerId,
    title: product.title,
    description: product.description,
    category: product.category,
    price: product.price,
    type: normalizeProductType(product.type),
    condition: product.condition,
    location: product.location,
    images: imageDetails.map((image) => image.imageUrl),
    imageDetails,
    seller: product.seller,
    sellerAvatarUrl: product.sellerAvatarUrl,
    phone: product.phone,
    createdAt: product.createdAt,
  };
}

export function getShopErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) {
    return error instanceof Error
      ? error.message
      : "An unexpected error occurred.";
  }

  if (!error.response) {
    return "Cannot reach server. Check your connection.";
  }

  const { status, data } = error.response;

  if (data && typeof data === "object") {
    const payload = data as Record<string, unknown>;

    if (payload.errors && typeof payload.errors === "object") {
      const messages = Object.values(payload.errors)
        .flatMap((value) => (Array.isArray(value) ? value : [value]))
        .filter((value): value is string => typeof value === "string");

      if (messages.length > 0) {
        return messages.join(" ");
      }
    }

    if (typeof payload.message === "string" && payload.message.trim()) {
      return payload.message;
    }

    if (typeof payload.title === "string" && payload.title.trim()) {
      return payload.title;
    }
  }

  return `Request failed (HTTP ${status}).`;
}

export const shopService = {
  async getProducts(): Promise<Product[]> {
    const { data } = await apiClient.get<BackendProduct[]>("/shop/products");

    return data.map(mapProduct);
  },

  async createProduct(payload: CreateProductPayload): Promise<Product> {
    const { data } = await apiClient.post<BackendProduct>(
      "/shop/products",
      payload,
    );

    return mapProduct(data);
  },

  async updateProduct(
    productId: string,
    payload: UpdateProductPayload,
  ): Promise<Product> {
    const { data } = await apiClient.put<BackendProduct>(
      `/shop/products/${productId}`,
      payload,
    );

    return mapProduct(data);
  },

  async deleteProduct(productId: string): Promise<void> {
    await apiClient.delete(`/shop/products/${productId}`);
  },

  async deleteProductImage(
    productId: string,
    imageId: string,
  ): Promise<void> {
    await apiClient.delete(
      `/shop/products/${productId}/images/${imageId}`,
    );
  },

  async uploadProductImages(
    productId: string,
    images: ListingImage[],
  ): Promise<string[]> {
    if (images.length === 0) return [];

    const formData = new FormData();

    images.forEach((image, index) => {
      const rawMime = image.mimeType?.toLowerCase() ?? "";
      const fileName = image.fileName ?? image.uri.split("?")[0];

      const extFromName =
        fileName.match(/\.([^.\\/]+)$/)?.[1]?.toLowerCase() ?? "";

      const mimeType = EXTENSION_BY_MIME[rawMime]
        ? rawMime
        : (MIME_BY_EXTENSION[extFromName] ?? null);

      const extension = mimeType ? EXTENSION_BY_MIME[mimeType] : null;

      if (!mimeType || !extension) {
        throw new Error(
          "Unsupported photo format. Select a JPG, PNG, or WEBP image.",
        );
      }

      formData.append("files", {
        uri: image.uri,
        name: `product-${index + 1}.${extension}`,
        type: mimeType,
      } as unknown as Blob);
    });

    const { data } = await apiClient.post<{ images: string[] }>(
      `/shop/products/${productId}/images`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );

    return (data.images ?? []).map(resolveImageUrl).filter(Boolean);
  },
};
