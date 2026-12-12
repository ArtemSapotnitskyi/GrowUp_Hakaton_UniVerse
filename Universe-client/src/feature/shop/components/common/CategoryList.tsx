
import { Pressable, ScrollView, StyleSheet, Text } from "react-native";

import { CATEGORIES } from "../../data/categories";

type CategoryListProps = {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
};

export default function CategoryList({
  selectedCategory,
  onSelectCategory,
}: CategoryListProps) {
  return (
    <>
      <Text style={styles.sectionTitle}>Categories</Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categories}
      >
        {CATEGORIES.map((item) => {
          const active = selectedCategory === item;

          return (
            <Pressable
              key={item}
              onPress={() => onSelectCategory(item)}
              style={[
                styles.categoryButton,
                active && styles.categoryButtonActive,
              ]}
            >
              <Text
                style={[
                  styles.categoryText,
                  active && styles.categoryTextActive,
                ]}
              >
                {item}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    color: "#17161A",
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 12,
  },
  categories: {
    gap: 9,
    paddingBottom: 16,
  },
  categoryButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E4E8EF",
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 9,
  },
  categoryButtonActive: {
    backgroundColor: "#003C7D",
    borderColor: "#003C7D",
  },
  categoryText: {
    color: "#77716B",
    fontSize: 12,
    fontWeight: "600",
  },
  categoryTextActive: {
    color: "#FFFFFF",
  },
});
