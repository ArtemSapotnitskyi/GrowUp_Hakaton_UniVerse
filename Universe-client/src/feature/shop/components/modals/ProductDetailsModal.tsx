
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Image,
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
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

const DOT_SLOT_WIDTH = 19;
const DOT_SIZE = 7;
const DOT_CENTER_OFFSET = (DOT_SLOT_WIDTH - DOT_SIZE) / 2;
const CONNECTED_WIDTH = 26;

export default function ProductDetailsModal({
  visible,
  product,
  imageWidth,
  onClose,
  onAction,
  getPriceLabel,
  getTypeLabel,
}: ProductDetailsModalProps) {
  const [imageRatios, setImageRatios] = useState<Record<string, number>>({});
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const scrollX = useRef(new Animated.Value(0)).current;

  const imageUris = product?.images ?? [];
  const imageKey = imageUris.join("|");

  useEffect(() => {
    let cancelled = false;

    setImageRatios({});
    setActiveImageIndex(0);
    scrollX.setValue(0);

    imageUris.forEach((uri) => {
      Image.getSize(
        uri,
        (width, height) => {
          if (!cancelled && height > 0) {
            setImageRatios((previous) => ({
              ...previous,
              [uri]: width / height,
            }));
          }
        },
        () => {
          // Keep the default aspect ratio if dimensions cannot be loaded.
        }
      );
    });

    return () => {
      cancelled = true;
    };
  }, [imageKey]);

  const currentImageRatio =
    imageRatios[imageUris[activeImageIndex]] ?? 4 / 3;

  const galleryHeight = Math.min(
    420,
    Math.max(180, imageWidth / currentImageRatio)
  );

  const safeImageWidth = Math.max(imageWidth, 1);

  // Convert the scroll position into the current page position.
  const pageProgress =
    imageUris.length > 1
      ? scrollX.interpolate({
          inputRange: imageUris.map(
            (_, index) => index * safeImageWidth
          ),
          outputRange: imageUris.map((_, index) => index),
          extrapolate: "clamp",
        })
      : scrollX.interpolate({
          inputRange: [0, 1],
          outputRange: [0, 0],
        });

  // The indicator expands between two dots and shrinks at each page.
  const indicatorInputRange: number[] = [];
  const indicatorOutputRange: number[] = [];

  if (imageUris.length > 1) {
    for (let step = 0; step <= (imageUris.length - 1) * 2; step++) {
      indicatorInputRange.push(step / 2);
      indicatorOutputRange.push(
        step % 2 === 0 ? DOT_SIZE : CONNECTED_WIDTH
      );
    }
  }

  const indicatorWidth =
    imageUris.length > 1
      ? pageProgress.interpolate({
          inputRange: indicatorInputRange,
          outputRange: indicatorOutputRange,
          extrapolate: "clamp",
        })
      : DOT_SIZE;

  const indicatorTranslateX = Animated.subtract(
    Animated.add(
      Animated.multiply(pageProgress, DOT_SLOT_WIDTH),
      DOT_CENTER_OFFSET
    ),
    Animated.divide(
      Animated.subtract(indicatorWidth, DOT_SIZE),
      2
    )
  );

  const handleGalleryScroll = (
    event: NativeSyntheticEvent<NativeScrollEvent>
  ) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / safeImageWidth);

    const nextIndex = Math.max(
      0,
      Math.min(index, imageUris.length - 1)
    );

    setActiveImageIndex(nextIndex);
  };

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
                <View style={styles.galleryWrapper}>
                  <View
                    style={[
                      styles.gallery,
                      {
                        width: imageWidth,
                        height: galleryHeight,
                      },
                    ]}
                  >
                    <Animated.ScrollView
                      key={imageKey}
                      horizontal
                      pagingEnabled
                      showsHorizontalScrollIndicator={false}
                      scrollEventThrottle={16}
                      onScroll={Animated.event(
                        [
                          {
                            nativeEvent: {
                              contentOffset: {
                                x: scrollX,
                              },
                            },
                          },
                        ],
                        {
                          useNativeDriver: false,
                        }
                      )}
                      onMomentumScrollEnd={handleGalleryScroll}
                      onScrollEndDrag={handleGalleryScroll}
                    >
                      {product.images.map((uri, index) => (
                        <View
                          key={`${uri}-${index}`}
                          style={[
                            styles.imageContainer,
                            {
                              width: imageWidth,
                              height: galleryHeight,
                            },
                          ]}
                        >
                          <Image
                            source={{ uri }}
                            style={styles.image}
                            resizeMode="contain"
                          />
                        </View>
                      ))}
                    </Animated.ScrollView>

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

                    {product.images.length > 1 && (
                      <View style={styles.imageCounter}>
                        <Text style={styles.imageCounterText}>
                          {activeImageIndex + 1} / {product.images.length}
                        </Text>
                      </View>
                    )}
                  </View>

                  {product.images.length > 1 && (
                    <View style={styles.pagination}>
                      {product.images.map((_, index) => (
                        <View
                          key={index}
                          style={styles.paginationSlot}
                        >
                          <View style={styles.paginationDot} />
                        </View>
                      ))}

                      <Animated.View
                        style={[
                          styles.activePaginationIndicator,
                          {
                            width: indicatorWidth,
                            transform: [
                              { translateX: indicatorTranslateX },
                            ],
                          },
                        ]}
                      />
                    </View>
                  )}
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
  galleryWrapper: {
    alignItems: "center",
  },
  gallery: {
    position: "relative",
    alignSelf: "center",
    backgroundColor: "#F6F5F0",
    overflow: "hidden",
  },
  imageContainer: {
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F6F5F0",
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
  imageCounter: {
    position: "absolute",
    right: 12,
    bottom: 12,
    backgroundColor: "rgba(23,22,26,0.65)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  imageCounterText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 14,
    height: 22,
    position: "relative",
  },
  paginationSlot: {
    width: DOT_SLOT_WIDTH,
    height: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  paginationDot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    backgroundColor: "#C9C6C0",
  },
  activePaginationIndicator: {
    position: "absolute",
    left: 0,
    top: 14,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    backgroundColor: "#003C7D",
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
