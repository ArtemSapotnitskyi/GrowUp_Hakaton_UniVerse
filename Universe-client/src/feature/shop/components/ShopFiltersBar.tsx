import React, { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Search } from "lucide-react-native";
import { CATEGORIES, FILTERS } from "../data";
import type { ProductFilter } from "../types";
import { ClearInputIcon } from "./ShopShared";

interface ShopFiltersBarProps {
  search: string;
  onChangeSearch: (value: string) => void;
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  selectedFilter: ProductFilter;
  onSelectFilter: (filter: ProductFilter) => void;
}

export default function ShopFiltersBar({
  search,
  onChangeSearch,
  selectedCategory,
  onSelectCategory,
  selectedFilter,
  onSelectFilter,
}: ShopFiltersBarProps) {
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  return (
    <View style={styles.container}>
      <View
        style={[styles.searchWrap, isSearchFocused && styles.searchWrapFocused]}
      >
        <Search size={18} color="#8B857D" strokeWidth={2.1} />

        <TextInput
          style={styles.searchInput}
          placeholder="Search products..."
          placeholderTextColor="#9A948C"
          value={search}
          onChangeText={onChangeSearch}
          onFocus={() => setIsSearchFocused(true)}
          onBlur={() => setIsSearchFocused(false)}
          returnKeyType="search"
        />

        {search.length > 0 && (
          <Pressable
            onPress={() => onChangeSearch("")}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            style={({ pressed }) => [
              styles.clearBtn,
              pressed && styles.pressed,
            ]}
          >
            <ClearInputIcon />
          </Pressable>
        )}
      </View>

      <View style={styles.block}>
        <Text style={styles.label}>Categories</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {CATEGORIES.map((item) => {
            const active = selectedCategory === item;
            return (
              <Pressable
                key={item}
                onPress={() => onSelectCategory(item)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={({ pressed }) => [
                  styles.chip,
                  active && styles.chipActive,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[styles.chipText, active && styles.chipTextActive]}
                >
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        {FILTERS.map((filter) => {
          const active = selectedFilter === filter.value;
          return (
            <Pressable
              key={filter.value}
              onPress={() => onSelectFilter(filter.value)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={({ pressed }) => [
                styles.filterChip,
                active && styles.filterChipActive,
                pressed && styles.pressed,
              ]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  active && styles.filterChipTextActive,
                ]}
              >
                {filter.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 14,
    marginBottom: 16,
  },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: "#E7E3DC",
    paddingLeft: 14,
    paddingRight: 10,
    height: 48,
    gap: 10,
  },
  searchWrapFocused: {
    borderColor: "#003C7D",
  },
  searchInput: {
    flex: 1,
    fontFamily: "Onest_400Regular",
    fontSize: 14.5,
    color: "#17161A",
    paddingVertical: 0,
  },
  clearBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#EFECE6",
    alignItems: "center",
    justifyContent: "center",
  },
  block: {
    gap: 9,
  },
  label: {
    fontFamily: "Onest_700Bold",
    fontSize: 15,
    color: "#17161A",
    letterSpacing: -0.2,
  },
  chipsRow: {
    gap: 8,
    paddingRight: 4,
  },
  chip: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EAE7E0",
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipActive: {
    backgroundColor: "#003C7D",
    borderColor: "#003C7D",
  },
  chipText: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 13,
    color: "#5F5A55",
  },
  chipTextActive: {
    color: "#FFFFFF",
  },
  filterChip: {
    backgroundColor: "#EFECE6",
    borderRadius: 14,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  filterChipActive: {
    backgroundColor: "#EAF1FA",
    borderWidth: 1,
    borderColor: "#C5DAF4",
  },
  filterChipText: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 12.5,
    color: "#5F5A55",
  },
  filterChipTextActive: {
    fontFamily: "Onest_700Bold",
    color: "#003C7D",
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.97 }],
  },
});
