
export type ProductFilter = "all" | "sale" | "free" | "swap";

export type FilterOption = {
  label: string;
  value: ProductFilter;
};

export const FILTERS: FilterOption[] = [
  { label: "All", value: "all" },
  { label: "For sale", value: "sale" },
  { label: "Free", value: "free" },
  { label: "Swap", value: "swap" },
];
