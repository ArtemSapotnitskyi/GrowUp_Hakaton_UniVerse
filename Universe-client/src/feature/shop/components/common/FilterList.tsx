
import { Pressable, StyleSheet, Text, View } from "react-native";

const FILTERS = [
  { label: "All", value: "all" },
  { label: "For sale", value: "sale" },
  { label: "Free", value: "free" },
  { label: "Swap", value: "swap" },
] as const;

type FilterListProps = {
  selectedFilter: string;
  onSelectFilter: (filter: string) => void;
};

export default function FilterList({
  selectedFilter,
  onSelectFilter,
}: FilterListProps) {
  return (
    <View style={styles.container}>
      {FILTERS.map((filter) => {
        const active = selectedFilter === filter.value;

        return (
          <Pressable
            key={filter.value}
            onPress={() => onSelectFilter(filter.value)}
            style={[
              styles.filterButton,
              active && styles.filterButtonActive,
            ]}
          >
            <Text
              style={[
                styles.filterText,
                active && styles.filterTextActive,
              ]}
            >
              {filter.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginBottom: 17,
  },
  filterButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E4E8EF",
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 9,
  },
  filterButtonActive: {
    backgroundColor: "#003C7D",
    borderColor: "#003C7D",
  },
  filterText: {
    color: "#77716B",
    fontSize: 12,
    fontWeight: "600",
  },
  filterTextActive: {
    color: "#FFFFFF",
  },
});
