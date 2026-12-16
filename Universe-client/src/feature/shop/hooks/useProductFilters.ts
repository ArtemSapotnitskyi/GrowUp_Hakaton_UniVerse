import { useCallback, useMemo, useState } from "react";
import type { Product, ProductFilter } from "../types";

export default function useProductFilters(products: Product[]) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedFilter, setSelectedFilter] = useState<ProductFilter>("all");

  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch =
        !normalizedSearch ||
        product.title.toLowerCase().includes(normalizedSearch) ||
        product.description.toLowerCase().includes(normalizedSearch) ||
        product.category.toLowerCase().includes(normalizedSearch);

      const matchesCategory =
        selectedCategory === "All" || product.category === selectedCategory;

      const matchesFilter =
        selectedFilter === "all" || product.type === selectedFilter;

      return matchesSearch && matchesCategory && matchesFilter;
    });
  }, [products, search, selectedCategory, selectedFilter]);

  const resetFilters = useCallback(() => {
    setSearch("");
    setSelectedCategory("All");
    setSelectedFilter("all");
  }, []);

  return {
    search,
    setSearch,
    selectedCategory,
    setSelectedCategory,
    selectedFilter,
    setSelectedFilter,
    filteredProducts,
    resetFilters,
  };
}
