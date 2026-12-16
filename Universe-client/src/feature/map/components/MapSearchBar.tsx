import React, { useEffect, useMemo, useRef, useState } from "react";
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
  {
    key: "faculty",
    label: "Faculties",
    activeColor: "#00478F",
    Icon: GraduationCap,
  },
  { key: "library", label: "Library", activeColor: "#059669", Icon: BookOpen },
  { key: "food", label: "Food & Coffee", activeColor: "#C84B31", Icon: Coffee },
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
  const blurTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (blurTimerRef.current) clearTimeout(blurTimerRef.current);
    };
  }, []);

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

  const handleFocus = () => {
    if (blurTimerRef.current) clearTimeout(blurTimerRef.current);
    setIsFocused(true);
  };

  // Delay blur so dropdown item onPress fires reliably
  const handleBlur = () => {
    blurTimerRef.current = setTimeout(() => setIsFocused(false), 120);
  };

  const handleSelect = (building: CampusBuilding) => {
    if (blurTimerRef.current) clearTimeout(blurTimerRef.current);
    setQuery(building.shortName);
    setIsFocused(false);
    Keyboard.dismiss();
    onSelectBuilding(building);
  };

  const handleSubmit = () => {
    if (matchingBuildings.length > 0) {
      handleSelect(matchingBuildings[0]);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchBox}>
        <View style={styles.searchIconWrap}>
          <Search size={16} color="#003C7D" strokeWidth={2.4} />
        </View>
        <TextInput
          style={styles.input}
          value={query}
          onChangeText={setQuery}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onSubmitEditing={handleSubmit}
          placeholder="Search PolSl building, faculty, coffee..."
          placeholderTextColor="#736D66"
          returnKeyType="search"
          autoCorrect={false}
        />
        {query.length > 0 && (
          <TouchableOpacity
            style={styles.clearButton}
            onPress={() => setQuery("")}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Clear search"
          >
            <X size={14} color="#5F5A55" />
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
              {matchingBuildings.map((item, index) => (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.dropdownItem,
                    index === matchingBuildings.length - 1 &&
                      styles.dropdownItemLast,
                  ]}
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
                active && {
                  backgroundColor: activeColor,
                  borderColor: activeColor,
                },
              ]}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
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
    backgroundColor: "rgba(255, 255, 255, 0.97)",
    borderWidth: 1,
    borderColor: "#E5E1D8",
    borderRadius: 24,
    paddingHorizontal: 10,
    height: 48,
    gap: 10,
    shadowColor: "#17161A",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  searchIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#EFECE6",
    alignItems: "center",
    justifyContent: "center",
  },
  input: {
    flex: 1,
    fontFamily: "Onest_600SemiBold",
    fontSize: 14.5,
    color: "#17161A",
    paddingVertical: 0,
  },
  clearButton: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#EFECE6",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 2,
  },
  dropdown: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E1D8",
    borderRadius: 20,
    maxHeight: 230,
    overflow: "hidden",
    shadowColor: "#17161A",
    shadowOpacity: 0.1,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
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
    borderBottomColor: "#E5E1D8",
    gap: 10,
  },
  dropdownItemLast: {
    borderBottomWidth: 0,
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
    color: "#17161A",
  },
  dropdownSub: {
    fontFamily: "Onest_400Regular",
    fontSize: 12,
    color: "#5F5A55",
    marginTop: 1,
  },
  dropdownCategory: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 11,
    color: "#736D66",
    textTransform: "capitalize",
  },
  emptyText: {
    fontFamily: "Onest_400Regular",
    fontSize: 13,
    color: "#736D66",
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
    backgroundColor: "rgba(255, 255, 255, 0.96)",
    borderWidth: 1,
    borderColor: "#E5E1D8",
    borderRadius: 20,
    paddingHorizontal: 13,
    paddingVertical: 8,
    shadowColor: "#17161A",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  chipText: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 13,
    color: "#17161A",
  },
  chipTextActive: {
    color: "#FFFFFF",
  },
});
