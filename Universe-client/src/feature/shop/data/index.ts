import type { FilterOption, ProductType } from "../types";

export const CATEGORIES = [
  "All",
  "Food",
  "Dorm",
  "Study",
  "Clothes",
  "Other",
] as const;

export const LISTING_CATEGORIES = CATEGORIES.filter(
  (category) => category !== "All",
);

export const LISTING_TYPES: readonly ProductType[] = ["sale", "free", "swap"];

export const PRODUCT_CONDITIONS = ["New", "Like new", "Good", "Used"] as const;

export const FILTERS: readonly FilterOption[] = [
  { label: "All", value: "all" },
  { label: "For sale", value: "sale" },
  { label: "Free", value: "free" },
  { label: "Swap", value: "swap" },
];
