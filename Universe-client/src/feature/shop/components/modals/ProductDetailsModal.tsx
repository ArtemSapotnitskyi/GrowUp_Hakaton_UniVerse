
import {
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import type { Product } from "../../types/product";

type ProductDetailsModalProps = {
  visible: boolean;
  product: Product | null;
  imageWidth: number;
  onClose: () => void;
  onAction: (product: Product) => void;
  getPriceLabel: (product: Product) => string;
  getTypeLabel: (type: Product["type"]) => string;
};

export default function ProductDetailsModal({
  visible,
  product,
  imageWidth,
  onClose,
  onAction,
  getPriceLabel,
  getTypeLabel,
}: ProductDetailsModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Listing details</Text>

            <Pressable
              style={styles.closeButton}
              onPress={onClose}
            >
              <Text style={styles.closeButtonText}>×</Text>
            </Pressable>
          </View>

          {product && (
            <>
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.content}
              >
                <View
                  style={[
                    styles.imageContainer,
                    { width: imageWidth },
                  ]}
                >
                  <Image
                    source={{ uri: product.images[0] }}
                    style={styles.image}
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
                      {getPriceLabel(product)}
                    </Text>
                  </View>
                </View>

                <View style={styles.titleRow}>
                  <Text style={styles.title}>
                    {product.title}
                  </Text>
                  <Text style={styles.type}>
                    {getTypeLabel(product.type)}
                  </Text>
                </View>

                <Text style={styles.category}>
                  {product.category}
                </Text>

                <Text style={styles.sectionTitle}>
                  Description
                </Text>

                <Text style={styles.description}>
                  {product.description}
                </Text>

                <View style={styles.divider} />

                <Text style={styles.sectionTitle}>
                  Product condition
                </Text>

                <Text style={styles.infoText}>
                  {product.condition}
                </Text>

                <Text style={styles.sectionTitle}>
                  Seller
                </Text>

                <Text style={styles.seller}>
                  {product.seller}
                </Text>

                <Text style={styles.sectionTitle}>
                  Pickup location
                </Text>

                <Text style={styles.infoText}>
                  {product.location}
                </Text>

                <Text style={styles.sectionTitle}>
                  Contact phone
                </Text>

                <Text style={styles.phone}>
                  {product.phone}
                </Text>
              </ScrollView>

              <View style={styles.footer}>
                {product.seller !== "You" && (
                  <Pressable
                    style={styles.actionButton}
                    onPress={() => onAction(product)}
                  >
                    <Text style={styles.actionButtonText}>
                      {product.type === "swap"
                        ? "Propose exchange"
                        : "Contact seller"}
                    </Text>
                  </Pressable>
                )}
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    paddingHorizontal: 15,
    paddingVertical: 25,
  },
  sheet: {
    backgroundColor: "#F6F5F0",
    borderRadius: 22,
    overflow: "hidden",
    maxHeight: "100%",
    flexShrink: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 15,
    paddingTop: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E2DC",
  },
  headerTitle: {
    color: "#17161A",
    fontSize: 20,
    fontWeight: "700",
    fontFamily: "Onest_600SemiBold",
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#E8E6E0",
    alignItems: "center",
    justifyContent: "center",
  },
  closeButtonText: {
    fontSize: 25,
    color: "#17161A",
    lineHeight: 29,
  },
  content: {
    paddingBottom: 15,
  },
  imageContainer: {
    height: 230,
    position: "relative",
    alignSelf: "center",
    backgroundColor: "#EAE7E0",
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  priceBadge: {
    position: "absolute",
    top: 12,
    left: 12,
    backgroundColor: "#003C7D",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
  },
  freeBadge: {
    backgroundColor: "#477B59",
  },
  swapBadge: {
    backgroundColor: "#8A633A",
  },
  priceBadgeText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingTop: 18,
    gap: 10,
  },
  title: {
    flex: 1,
    color: "#17161A",
    fontSize: 21,
    fontWeight: "700",
    fontFamily: "Onest_600SemiBold",
  },
  type: {
    color: "#77716B",
    fontSize: 11,
  },
  category: {
    color: "#003C7D",
    fontSize: 14,
    fontWeight: "600",
    paddingHorizontal: 18,
    marginTop: 8,
  },
  sectionTitle: {
    color: "#17161A",
    fontSize: 16,
    fontWeight: "700",
    paddingHorizontal: 18,
    marginTop: 20,
    marginBottom: 7,
    fontFamily: "Onest_600SemiBold",
  },
  description: {
    color: "#625D57",
    fontSize: 15,
    lineHeight: 23,
    paddingHorizontal: 18,
  },
  divider: {
    height: 1,
    backgroundColor: "#E5E2DC",
    marginHorizontal: 18,
    marginTop: 18,
  },
  infoText: {
    color: "#625D57",
    fontSize: 15,
    paddingHorizontal: 18,
  },
  seller: {
    color: "#003C7D",
    fontSize: 16,
    fontWeight: "600",
    paddingHorizontal: 18,
  },
  phone: {
    color: "#003C7D",
    fontSize: 16,
    fontWeight: "600",
    paddingHorizontal: 18,
  },
  footer: {
    paddingHorizontal: 18,
    paddingTop: 13,
    paddingBottom: Platform.OS === "ios" ? 22 : 16,
    backgroundColor: "#F6F5F0",
    borderTopWidth: 1,
    borderTopColor: "#E5E2DC",
  },
  actionButton: {
    width: "100%",
    minHeight: 54,
    backgroundColor: "#003C7D",
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    paddingVertical: 14,
    shadowColor: "#003C7D",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.75,
    shadowRadius: 5,
    elevation: 5,
  },
  actionButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    fontFamily: "Onest_600SemiBold",
    textAlign: "center",
  },
});
