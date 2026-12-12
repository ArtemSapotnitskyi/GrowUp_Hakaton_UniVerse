
import { useMemo, useState } from "react";

import type { Product } from "../types/product";

export default function useProductFilters(products: Product[]) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedFilter, setSelectedFilter] = useState("all");

  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch =
        product.title.toLowerCase().includes(normalizedSearch) ||
        product.description.toLowerCase().includes(normalizedSearch) ||
        product.category.toLowerCase().includes(normalizedSearch);

      const matchesCategory =
        selectedCategory === "All" ||
        product.category === selectedCategory;

      const matchesFilter =
        selectedFilter === "all" ||
        product.type === selectedFilter;

      return matchesSearch && matchesCategory && matchesFilter;
    });
  }, [products, search, selectedCategory, selectedFilter]);

  return {
    search,
    setSearch,
    selectedCategory,
    setSelectedCategory,
    selectedFilter,
    setSelectedFilter,
    filteredProducts,
  };
}
