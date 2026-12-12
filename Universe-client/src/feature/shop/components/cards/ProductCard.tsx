
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import type { Product } from "../../types/product";

type ProductCardProps = {
  product: Product;
  priceLabel: string;
  onPress: () => void;
};

export default function ProductCard({
  product,
  priceLabel,
  onPress,
}: ProductCardProps) {
  return (
    <Pressable
      style={styles.productCard}
      onPress={onPress}
    >
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: product.images[0] }}
          style={styles.productImage}
          resizeMode="cover"
        />

        <View
          style={[
            styles.priceBadge,
            product.type === "free" && styles.freeBadge,
            product.type === "swap" && styles.swapBadge,
          ]}
        >
          <Text style={styles.priceBadgeText}>
            {priceLabel}
          </Text>
        </View>

        {product.images.length > 1 && (
          <View style={styles.photoCount}>
            <Text style={styles.photoCountText}>
              +{product.images.length - 1}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.productInfo}>
        <Text style={styles.productCategory}>
          {product.category}
        </Text>

        <Text style={styles.productTitle} numberOfLines={2}>
          {product.title}
        </Text>

        <Text style={styles.productLocation} numberOfLines={1}>
          {product.location}
        </Text>

        <Text style={styles.productCondition}>
          {product.condition}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  productCard: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E4E8EF",
  },
  imageContainer: {
    height: 145,
    position: "relative",
    backgroundColor: "#EAE7E0",
  },
  productImage: {
    width: "100%",
    height: "100%",
  },
  priceBadge: {
    position: "absolute",
    top: 9,
    left: 9,
    zIndex: 2,
    backgroundColor: "#003C7D",
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  freeBadge: {
    backgroundColor: "#477B59",
  },
  swapBadge: {
    backgroundColor: "#8A633A",
  },
  priceBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
    fontFamily: "Onest_600SemiBold",
  },
  photoCount: {
    position: "absolute",
    right: 9,
    bottom: 9,
    backgroundColor: "rgba(0,0,0,0.65)",
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
  },
  photoCountText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  productInfo: {
    padding: 11,
  },
  productCategory: {
    color: "#003C7D",
    fontSize: 10,
    fontWeight: "700",
    textTransform: "uppercase",
    marginBottom: 5,
  },
  productTitle: {
    color: "#17161A",
    fontSize: 14,
    fontWeight: "700",
    minHeight: 36,
    fontFamily: "Onest_600SemiBold",
  },
  productLocation: {
    color: "#77716B",
    fontSize: 11,
    marginTop: 7,
  },
  productCondition: {
    color: "#8C867F",
    fontSize: 10,
    marginTop: 5,
  },
});
