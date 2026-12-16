
import { Pencil, Trash2 } from "lucide-react-native";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { Product } from "../types";
import { PriceBadge, ProductThumbnail } from "./ShopShared";

interface MyOfferCardProps {
  product: Product;
  onPress: () => void;
  onDelete: () => void;
  onEdit: () => void;
  isDeleting: boolean;
}

export default function MyOfferCard({
  product,
  onPress,
  onDelete,
  onEdit,
  isDeleting,
}: MyOfferCardProps) {
  return (
    <View style={styles.card}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Open ${product.title}`}
        style={({ pressed }) => [styles.body, pressed && styles.pressed]}
      >
        <ProductThumbnail
          uri={product.images[0]}
          style={styles.thumbnail}
          iconSize={22}
        />

        <View style={styles.info}>
          <View style={styles.topRow}>
            <Text style={styles.category} numberOfLines={1}>
              {product.category}
            </Text>
            <PriceBadge product={product} size="sm" />
          </View>

          <Text style={styles.title} numberOfLines={2}>
            {product.title}
          </Text>

          <Text style={styles.meta} numberOfLines={1}>
            {product.condition} · {product.location}
          </Text>
        </View>
      </Pressable>

      <View style={styles.actions}>
        <Pressable
          onPress={onEdit}
          disabled={isDeleting}
          accessibilityRole="button"
          accessibilityLabel={`Edit ${product.title}`}
          style={({ pressed }) => [
            styles.actionBtn,
            styles.editBtn,
            pressed && styles.editBtnPressed,
          ]}
        >
          <Pencil size={17} color="#003C7D" strokeWidth={2} />
          <Text style={styles.editText}>Edit</Text>
        </Pressable>

        <View style={styles.separator} />

        <Pressable
          onPress={onDelete}
          disabled={isDeleting}
          accessibilityRole="button"
          accessibilityLabel={`Delete ${product.title}`}
          style={({ pressed }) => [
            styles.actionBtn,
            styles.deleteBtn,
            pressed && !isDeleting && styles.deleteBtnPressed,
          ]}
        >
          {isDeleting ? (
            <ActivityIndicator size="small" color="#B91C1C" />
          ) : (
            <>
              <Trash2 size={17} color="#B91C1C" strokeWidth={2} />
              <Text style={styles.deleteText}>Delete</Text>
            </>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#EAE7E0",
    overflow: "hidden",
    marginBottom: 10,
    shadowColor: "#17161A",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  body: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    gap: 12,
  },
  thumbnail: {
    width: 78,
    height: 78,
    borderRadius: 12,
  },
  info: {
    flex: 1,
    gap: 4,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  category: {
    fontFamily: "Onest_700Bold",
    fontSize: 10.5,
    color: "#003C7D",
    textTransform: "uppercase",
    letterSpacing: 0.4,
    flexShrink: 1,
  },
  title: {
    fontFamily: "Onest_700Bold",
    fontSize: 14.5,
    lineHeight: 19,
    color: "#17161A",
  },
  meta: {
    fontFamily: "Onest_400Regular",
    fontSize: 12,
    color: "#8B857D",
  },
  actions: {
    width: 76,
    borderLeftWidth: 1,
    borderLeftColor: "#EFECE6",
  },
  actionBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  editBtn: {
    backgroundColor: "#F3F7FC",
  },
  editBtnPressed: {
    backgroundColor: "#E3EDF8",
  },
  editText: {
    fontFamily: "Onest_700Bold",
    fontSize: 10,
    color: "#003C7D",
  },
  separator: {
    height: 1,
    backgroundColor: "#EFECE6",
  },
  deleteBtn: {
    backgroundColor: "#FDF7F7",
  },
  deleteBtnPressed: {
    backgroundColor: "#FDECEC",
  },
  deleteText: {
    fontFamily: "Onest_700Bold",
    fontSize: 10,
    color: "#B91C1C",
  },
  pressed: {
    opacity: 0.85,
  },
});
