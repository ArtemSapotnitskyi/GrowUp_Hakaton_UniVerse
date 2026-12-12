
import {
    Image,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import type { Product } from "../../types/product";

type MyOfferCardProps = {
  product: Product;
  selected: boolean;
  onPress: () => void;
};

export default function MyOfferCard({
  product,
  selected,
  onPress,
}: MyOfferCardProps) {
  return (
    <Pressable
      style={[
        styles.container,
        selected && styles.containerSelected,
      ]}
      onPress={onPress}
    >
      <Image
        source={{ uri: product.images[0] }}
        style={styles.image}
        resizeMode="cover"
      />

      <View style={styles.content}>
        <Text style={styles.category}>
          {product.category}
        </Text>

        <Text style={styles.title} numberOfLines={2}>
          {product.title}
        </Text>

        <Text style={styles.condition}>
          {product.condition}
        </Text>

        {selected && (
          <View style={styles.selectedBadge}>
            <Text style={styles.selectedBadgeText}>
              Selected
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E4E8EF",
    borderRadius: 13,
    overflow: "hidden",
    marginBottom: 10,
  },
  containerSelected: {
    borderColor: "#003C7D",
    borderWidth: 2,
    backgroundColor: "#F3F7FC",
  },
  image: {
    width: 85,
    height: 100,
    backgroundColor: "#EAE7E0",
  },
  content: {
    flex: 1,
    padding: 11,
    justifyContent: "center",
  },
  category: {
    color: "#003C7D",
    fontSize: 10,
    fontWeight: "700",
    textTransform: "uppercase",
    marginBottom: 5,
  },
  title: {
    color: "#17161A",
    fontSize: 13,
    fontWeight: "800",
  },
  condition: {
    color: "#8C867F",
    fontSize: 10,
    marginTop: 6,
  },
  selectedBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#003C7D",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 7,
  },
  selectedBadgeText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "700",
  },
});
