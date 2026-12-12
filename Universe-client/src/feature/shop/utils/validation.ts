
import type { ListingFormData } from "../types/shop";

export type ValidationResult = {
  isValid: boolean;
  errorTitle: string | null;
  errorMessage: string | null;
};

export function validateListing(
  form: ListingFormData
): ValidationResult {
  const invalid = (
    title: string,
    message: string
  ): ValidationResult => ({
    isValid: false,
    errorTitle: title,
    errorMessage: message,
  });

  if (!form.title.trim()) {
    return invalid(
      "Missing title",
      "Please enter the product title."
    );
  }

  if (!form.description.trim()) {
    return invalid(
      "Missing description",
      "Please describe your product."
    );
  }

  if (form.type === "sale") {
    const numericPrice = Number(form.price);

    if (
      !form.price.trim() ||
      !Number.isInteger(numericPrice) ||
      numericPrice <= 0
    ) {
      return invalid(
        "Invalid price",
        "Enter a valid price in Coins."
      );
    }
  }

  if (!form.location.trim()) {
    return invalid(
      "Missing location",
      "Please enter the pickup location."
    );
  }

  const normalizedPhone = form.phone.trim();

  if (!normalizedPhone) {
    return invalid(
      "Missing phone number",
      "A contact phone number is required."
    );
  }

  const phoneDigits = normalizedPhone.replace(/\D/g, "");

  if (phoneDigits.length < 9) {
    return invalid(
      "Invalid phone number",
      "Please enter a valid phone number."
    );
  }

  return {
    isValid: true,
    errorTitle: null,
    errorMessage: null,
  };
}
