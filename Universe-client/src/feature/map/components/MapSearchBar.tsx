import React, { useMemo, useState } from "react";
import {
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  BookOpen,
  Coffee,
  GraduationCap,
  Landmark,
  LayoutGrid,
  Search,
  X,
} from "lucide-react-native";
import { BuildingCategory, CampusBuilding } from "../types";

export type CategoryFilter = BuildingCategory | "all";

interface MapSearchBarProps {
  buildings: CampusBuilding[];
  selectedCategory: CategoryFilter;
  onSelectCategory: (category: CategoryFilter) => void;
  onSelectBuilding: (building: CampusBuilding) => void;
}

const CATEGORY_CHIPS: {
  key: CategoryFilter;
  label: string;
  activeColor: string;
  Icon: React.ComponentType<{ size?: number; color?: string }>;
}[] = [
  { key: "all", label: "All", activeColor: "#003C7D", Icon: LayoutGrid },
  { key: "faculty", label: "Faculties", activeColor: "#00478F", Icon: GraduationCap },
  { key: "library", label: "Library", activeColor: "#059669", Icon: BookOpen },
  { key: "food", label: "Food & Coffee", activeColor: "#E11D48", Icon: Coffee },
  { key: "admin", label: "Campus", activeColor: "#4F46E5", Icon: Landmark },
];

export default function MapSearchBar({
  buildings,
  selectedCategory,
  onSelectCategory,
  onSelectBuilding,
}: MapSearchBarProps) {
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const trimmedQuery = query.trim().toLowerCase();

  const matchingBuildings = useMemo(() => {
    if (!trimmedQuery) return [];
    return buildings.filter((b) => {
      if (b.showMarker === false) return false;
      const matchesCategory =
        selectedCategory === "all" ||
        (b.categories ?? [b.category]).includes(selectedCategory);
      if (!matchesCategory) return false;
      return (
        b.shortName.toLowerCase().includes(trimmedQuery) ||
        b.fullName.toLowerCase().includes(trimmedQuery) ||
        b.address.toLowerCase().includes(trimmedQuery)
      );
    });
  }, [buildings, selectedCategory, trimmedQuery]);

  const showDropdown = isFocused && trimmedQuery.length > 0;

  const handleSelect = (building: CampusBuilding) => {
    setQuery(building.shortName);
    setIsFocused(false);
    Keyboard.dismiss();
    onSelectBuilding(building);
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchBox}>
        <View style={styles.searchIconWrap}>
          <Search size={16} color="#003C7D" strokeWidth={2.5} />
        </View>
        <TextInput
          style={styles.input}
          value={query}
          onChangeText={setQuery}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder="Search PolSl building, faculty, coffee..."
          placeholderTextColor="#94A3B8"
          returnKeyType="search"
          autoCorrect={false}
        />
        {query.length > 0 && (
          <TouchableOpacity
            style={styles.clearButton}
            onPress={() => setQuery("")}
            hitSlop={8}
            accessibilityLabel="Clear search"
          >
            <X size={14} color="#64748B" />
          </TouchableOpacity>
        )}
      </View>

      {showDropdown && (
        <View style={styles.dropdown}>
          {matchingBuildings.length === 0 ? (
            <Text style={styles.emptyText}>No matching buildings found</Text>
          ) : (
            <ScrollView
              style={styles.dropdownScroll}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {matchingBuildings.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.dropdownItem}
                  activeOpacity={0.75}
                  onPress={() => handleSelect(item)}
                >
                  <View
                    style={[
                      styles.colorDot,
                      { backgroundColor: item.facultyColor },
                    ]}
                  />
                  <View style={styles.dropdownTextWrap}>
                    <Text style={styles.dropdownTitle} numberOfLines={1}>
                      {item.shortName}
                    </Text>
                    <Text style={styles.dropdownSub} numberOfLines={1}>
                      {item.fullName}
                    </Text>
                  </View>
                  <Text style={styles.dropdownCategory}>{item.category}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>
      )}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
        keyboardShouldPersistTaps="handled"
      >
        {CATEGORY_CHIPS.map(({ key, label, activeColor, Icon }) => {
          const active = selectedCategory === key;
          return (
            <TouchableOpacity
              key={key}
              style={[
                styles.chip,
                active && { backgroundColor: activeColor, borderColor: activeColor },
              ]}
              activeOpacity={0.85}
              onPress={() => onSelectCategory(key)}
            >
              <Icon size={14} color={active ? "#FFFFFF" : activeColor} />
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.96)",
    borderRadius: 24,
    paddingHorizontal: 10,
    height: 48,
    gap: 10,
    shadowColor: "#0F172A",
    shadowOpacity: 0.12,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  searchIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
  },
  input: {
    flex: 1,
    fontFamily: "Onest_600SemiBold",
    fontSize: 14.5,
    color: "#1E293B",
    paddingVertical: 0,
  },
  clearButton: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 2,
  },
  dropdown: {
    backgroundColor: "rgba(255, 255, 255, 0.98)",
    borderRadius: 20,
    maxHeight: 230,
    overflow: "hidden",
    shadowColor: "#0F172A",
    shadowOpacity: 0.14,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 7,
  },
  dropdownScroll: {
    maxHeight: 230,
  },
  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E2E8F0",
    gap: 10,
  },
  colorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  dropdownTextWrap: {
    flex: 1,
  },
  dropdownTitle: {
    fontFamily: "Onest_700Bold",
    fontSize: 14,
    color: "#1E293B",
  },
  dropdownSub: {
    fontFamily: "Onest_400Regular",
    fontSize: 12,
    color: "#64748B",
    marginTop: 1,
  },
  dropdownCategory: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 11,
    color: "#64748B",
    textTransform: "capitalize",
  },
  emptyText: {
    fontFamily: "Onest_400Regular",
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    paddingVertical: 16,
  },
  chipsRow: {
    gap: 8,
    paddingRight: 8,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255, 255, 255, 0.94)",
    borderRadius: 20,
    paddingHorizontal: 13,
    paddingVertical: 8,
    shadowColor: "#0F172A",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  chipActive: {
    backgroundColor: "#003C7D",
  },
  chipText: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 13,
    color: "#1E293B",
  },
  chipTextActive: {
    color: "#FFFFFF",
  },
});
