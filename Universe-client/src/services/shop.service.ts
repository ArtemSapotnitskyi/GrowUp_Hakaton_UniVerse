
import type { Product, ProductType } from "../feature/shop/types/product";
import type { ListingImage } from "../feature/shop/types/shop";
import { API_BASE_URL, apiClient } from "./apiClient";

type BackendProductImage = {
  id: string;
  imageUrl: string;
  displayOrder: number;
};

type BackendProduct = {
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
  images: BackendProductImage[];
  createdAt: string;
};

export type CreateProductRequest = {
  title: string;
  description: string;
  category: string;
  type: ProductType;
  price: number;
  condition: string;
  location: string;
  phone: string;
};

function resolveImageUrl(imageUrl: string): string {
  if (/^https?:\/\//i.test(imageUrl)) {
    return imageUrl;
  }

  const apiOrigin = API_BASE_URL.replace(/\/api\/?$/, "");

  if (!apiOrigin) {
    throw new Error("API base URL is not configured.");
  }

  return `${apiOrigin}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
}

function mapProduct(product: BackendProduct): Product {
  return {
    id: product.id,
    sellerId: product.sellerId,
    title: product.title,
    description: product.description,
    category: product.category,
    price: product.price,
    type: product.type.toLowerCase() as Product["type"],
    condition: product.condition,
    location: product.location,
    images: product.images
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((image) => resolveImageUrl(image.imageUrl)),
    seller: product.seller,
    phone: product.phone,
  };
}

export async function getProducts(): Promise<Product[]> {
  const response = await apiClient.get<BackendProduct[]>("/shop/products");

  return response.data.map(mapProduct);
}

export async function createProduct(
  request: CreateProductRequest
): Promise<Product> {
  const response = await apiClient.post<BackendProduct>(
    "/shop/products",
    request
  );

  return mapProduct(response.data);
}

export async function deleteProduct(productId: string): Promise<void> {
  await apiClient.delete(`/shop/products/${productId}`);
}

export async function uploadProductImages(
  productId: string,
  images: ListingImage[]
): Promise<string[]> {
  if (images.length === 0) {
    return [];
  }

  const mimeTypesByExtension: Record<string, string> = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
  };

  const extensionsByMime: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };

  const formData = new FormData();

  images.forEach((image, index) => {
    const mimeType = image.mimeType?.toLowerCase() ?? "";
    const fileName = image.fileName ?? image.uri.split("?")[0];

    const extensionFromName =
      fileName.match(/\.([^.\\/]+)$/)?.[1]?.toLowerCase() ?? "";

    const normalizedMimeType =
      extensionsByMime[mimeType]
        ? mimeType
        : mimeTypesByExtension[extensionFromName]
          ? mimeTypesByExtension[extensionFromName]
          : null;

    const extension = normalizedMimeType
      ? extensionsByMime[normalizedMimeType]
      : null;

    if (!normalizedMimeType || !extension) {
      throw new Error(
        "Unsupported photo format. Select a JPG, PNG, or WEBP image."
      );
    }

    formData.append(
      "files",
      {
        uri: image.uri,
        name: `product-${index + 1}.${extension}`,
        type: normalizedMimeType,
      } as unknown as Blob
    );
  });

  const response = await apiClient.post<{ images: string[] }>(
    `/shop/products/${productId}/images`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data.images.map(resolveImageUrl);
}
