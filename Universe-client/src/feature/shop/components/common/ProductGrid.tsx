
import { StyleSheet, View } from "react-native";

import type { Product } from "../../types/product";
import ProductCard from "../cards/ProductCard";

type ProductGridProps = {
  products: Product[];
  onProductPress: (product: Product) => void;
  getPriceLabel: (product: Product) => string;
};

export default function ProductGrid({
  products,
  onProductPress,
  getPriceLabel,
}: ProductGridProps) {
  return (
    <View style={styles.container}>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          priceLabel={getPriceLabel(product)}
          onPress={() => onProductPress(product)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 14,
  },
});
