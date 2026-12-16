import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { MapPin } from "lucide-react-native";
import type { Product } from "../types";
import { PriceBadge, ProductThumbnail } from "./ShopShared";

interface ProductCardProps {
  product: Product;
  onPress: (product: Product) => void;
}

export default function ProductCard({ product, onPress }: ProductCardProps) {
  return (
    <Pressable
      onPress={() => onPress(product)}
      accessibilityRole="button"
      accessibilityLabel={product.title}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.mediaWrap}>
        <ProductThumbnail
          uri={product.images[0]}
          style={styles.thumbnail}
          iconSize={30}
        />

        <View style={styles.badgePosition}>
          <PriceBadge product={product} size="sm" />
        </View>

        {product.images.length > 1 && (
          <View style={styles.photoCount}>
            <Text style={styles.photoCountText}>
              +{product.images.length - 1}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.info}>
        <Text style={styles.category} numberOfLines={1}>
          {product.category}
        </Text>

        <Text style={styles.title} numberOfLines={2}>
          {product.title}
        </Text>

        <View style={styles.metaRow}>
          <MapPin size={12} color="#8B857D" strokeWidth={2} />
          <Text style={styles.location} numberOfLines={1}>
            {product.location}
          </Text>
        </View>

        <Text style={styles.condition} numberOfLines={1}>
          {product.condition}
        </Text>
      </View>
    </Pressable>
  );
}

interface ProductGridProps {
  products: Product[];
  onProductPress: (product: Product) => void;
}

export function ProductGrid({ products, onProductPress }: ProductGridProps) {
  return (
    <View style={styles.grid}>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onPress={onProductPress}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
  },
  card: {
    width: "48.2%",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#EAE7E0",
    shadowColor: "#17161A",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  mediaWrap: {
    height: 142,
    position: "relative",
  },
  thumbnail: {
    width: "100%",
    height: "100%",
  },
  badgePosition: {
    position: "absolute",
    top: 8,
    left: 8,
    zIndex: 2,
  },
  photoCount: {
    position: "absolute",
    right: 8,
    bottom: 8,
    backgroundColor: "rgba(23, 22, 26, 0.72)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  photoCountText: {
    fontFamily: "Onest_700Bold",
    fontSize: 11,
    color: "#FFFFFF",
    fontVariant: ["tabular-nums"],
  },
  info: {
    padding: 12,
    gap: 4,
  },
  category: {
    fontFamily: "Onest_700Bold",
    fontSize: 10.5,
    color: "#003C7D",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  title: {
    fontFamily: "Onest_700Bold",
    fontSize: 14.5,
    lineHeight: 19,
    color: "#17161A",
    minHeight: 38,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  location: {
    flex: 1,
    fontFamily: "Onest_400Regular",
    fontSize: 12,
    color: "#6B665F",
  },
  condition: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 11.5,
    color: "#8B857D",
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
});
