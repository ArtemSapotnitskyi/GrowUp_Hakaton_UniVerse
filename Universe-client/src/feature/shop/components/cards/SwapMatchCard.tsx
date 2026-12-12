
import {
    Image,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import type { Product } from "../../types/product";

type SwapMatchCardProps = {
  product: Product;
  onPress: () => void;
};

export default function SwapMatchCard({
  product,
  onPress,
}: SwapMatchCardProps) {
  return (
    <Pressable
      style={styles.container}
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

        <Text style={styles.description} numberOfLines={2}>
          {product.description}
        </Text>

        <Text style={styles.location} numberOfLines={1}>
          {product.location}
        </Text>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            Available for swap
          </Text>
        </View>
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
    borderRadius: 14,
    overflow: "hidden",
    marginBottom: 12,
  },
  image: {
    width: 105,
    minHeight: 145,
    backgroundColor: "#EAE7E0",
  },
  content: {
    flex: 1,
    padding: 12,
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
    fontSize: 14,
    fontWeight: "800",
  },
  description: {
    color: "#77716B",
    fontSize: 11,
    lineHeight: 16,
    marginTop: 5,
  },
  location: {
    color: "#8C867F",
    fontSize: 10,
    marginTop: 7,
  },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: "#EDF4EE",
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 7,
    marginTop: 9,
  },
  badgeText: {
    color: "#477B59",
    fontSize: 10,
    fontWeight: "700",
  },
});
