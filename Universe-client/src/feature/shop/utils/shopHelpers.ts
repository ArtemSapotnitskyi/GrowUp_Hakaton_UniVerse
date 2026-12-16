import type {
  ListingFormData,
  Product,
  ProductType,
  ValidationResult,
} from "../types";

export function getPriceLabel(product: Product): string {
  if (product.type === "free") return "FREE";
  if (product.type === "swap") return "SWAP";
  return `${product.price} Coins`;
}

export function getTypeLabel(type: ProductType): string {
  if (type === "sale") return "Sell";
  if (type === "free") return "Free";
  return "Swap";
}

export function getMyProducts(
  products: Product[],
  currentUserId: string | null,
): Product[] {
  if (!currentUserId) return [];
  return products.filter((product) => product.sellerId === currentUserId);
}

export function getSwapProducts(
  products: Product[],
  currentUserId: string | null,
): Product[] {
  return products.filter(
    (product) =>
      product.type === "swap" &&
      (!currentUserId || product.sellerId !== currentUserId),
  );
}

export function getProductById(
  products: Product[],
  productId: string,
): Product | null {
  return products.find((product) => product.id === productId) ?? null;
}

export function validateListing(form: ListingFormData): ValidationResult {
  const invalid = (title: string, message: string): ValidationResult => ({
    isValid: false,
    errorTitle: title,
    errorMessage: message,
  });

  if (!form.title.trim()) {
    return invalid("Missing title", "Please enter the product title.");
  }

  if (!form.description.trim()) {
    return invalid("Missing description", "Please describe your product.");
  }

  if (form.type === "sale") {
    const trimmedPrice = form.price.trim();
    const numericPrice = Number(trimmedPrice);

    if (
      !trimmedPrice ||
      !Number.isSafeInteger(numericPrice) ||
      numericPrice <= 0
    ) {
      return invalid("Invalid price", "Enter a valid whole price in Coins.");
    }
  }

  if (!form.location.trim()) {
    return invalid("Missing location", "Please enter the pickup location.");
  }

  const normalizedPhone = form.phone.trim();
  if (!normalizedPhone) {
    return invalid(
      "Missing phone number",
      "A contact phone number is required.",
    );
  }

  const phoneDigits = normalizedPhone.replace(/\D/g, "");
  if (phoneDigits.length < 9) {
    return invalid(
      "Invalid phone number",
      "Please enter a valid phone number.",
    );
  }

  return {
    isValid: true,
    errorTitle: null,
    errorMessage: null,
  };
}
