import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Image,
  Modal,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MapPin, Phone, Repeat, Sparkles, User } from "lucide-react-native";
import type { Product } from "../types";
import { getTypeLabel } from "../utils/shopHelpers";
import { ModalCloseIcon, PriceBadge, ProductThumbnail } from "./ShopShared";

interface ProductDetailsModalProps {
  visible: boolean;
  product: Product | null;
  imageWidth: number;
  isOwnProduct: boolean;
  onClose: () => void;
  onAction: (product: Product) => void;
}

const DOT_SLOT_WIDTH = 18;
const DOT_SIZE = 7;
const DOT_CENTER_OFFSET = (DOT_SLOT_WIDTH - DOT_SIZE) / 2;
const CONNECTED_WIDTH = 24;

export default function ProductDetailsModal({
  visible,
  product,
  imageWidth,
  isOwnProduct,
  onClose,
  onAction,
}: ProductDetailsModalProps) {
  const insets = useSafeAreaInsets();
  const slideAnim = useRef(new Animated.Value(32)).current;
  const scrollX = useRef(new Animated.Value(0)).current;

  const [imageRatios, setImageRatios] = useState<Record<string, number>>({});
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const imageUris = product?.images ?? [];
  const imageKey = imageUris.join("|");
  const safeImageWidth = Math.max(imageWidth, 1);

  useEffect(() => {
    if (visible) {
      slideAnim.setValue(32);
      Animated.spring(slideAnim, {
        toValue: 0,
        damping: 24,
        stiffness: 260,
        mass: 0.9,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, slideAnim]);

  useEffect(() => {
    let cancelled = false;
    setImageRatios({});
    setActiveImageIndex(0);
    scrollX.setValue(0);

    imageUris.forEach((uri) => {
      Image.getSize(
        uri,
        (w, h) => {
          if (!cancelled && h > 0) {
            setImageRatios((prev) => ({ ...prev, [uri]: w / h }));
          }
        },
        () => undefined,
      );
    });

    return () => {
      cancelled = true;
    };
  }, [imageKey, scrollX]);

  const currentRatio = imageRatios[imageUris[activeImageIndex]] ?? 4 / 3;
  const galleryHeight =
    imageUris.length > 0
      ? Math.min(340, Math.max(200, safeImageWidth / currentRatio))
      : 190;

  const hasMultipleImages = imageUris.length > 1;

  const pageProgress = hasMultipleImages
    ? scrollX.interpolate({
        inputRange: imageUris.map((_, index) => index * safeImageWidth),
        outputRange: imageUris.map((_, index) => index),
        extrapolate: "clamp",
      })
    : scrollX.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 0],
      });

  const indicatorInputRange: number[] = [];
  const indicatorOutputRange: number[] = [];

  if (hasMultipleImages) {
    for (let step = 0; step <= (imageUris.length - 1) * 2; step++) {
      indicatorInputRange.push(step / 2);
      indicatorOutputRange.push(step % 2 === 0 ? DOT_SIZE : CONNECTED_WIDTH);
    }
  }

  const indicatorWidth = hasMultipleImages
    ? pageProgress.interpolate({
        inputRange: indicatorInputRange,
        outputRange: indicatorOutputRange,
        extrapolate: "clamp",
      })
    : DOT_SIZE;

  const indicatorTranslateX = Animated.subtract(
    Animated.add(
      Animated.multiply(pageProgress, DOT_SLOT_WIDTH),
      DOT_CENTER_OFFSET,
    ),
    Animated.divide(Animated.subtract(indicatorWidth, DOT_SIZE), 2),
  );

  const handleGalleryScroll = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / safeImageWidth);
    setActiveImageIndex(Math.max(0, Math.min(index, imageUris.length - 1)));
  };

  return (
    <Modal
      visible={visible && Boolean(product)}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close details"
        />

        <Animated.View
          style={[
            styles.sheet,
            {
              paddingBottom: Math.max(insets.bottom, 16) + 4,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <View style={styles.handleWrap}>
            <View style={styles.handle} />
          </View>

          <View style={styles.headerRow}>
            <Text style={styles.headerTitle}>Listing Details</Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close"
              style={({ pressed }) => [
                styles.closeBtn,
                pressed && styles.pressed,
              ]}
            >
              <ModalCloseIcon color="#17161A" />
            </Pressable>
          </View>

          {product && (
            <>
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.body}
              >
                {/* Gallery */}
                <View style={styles.galleryBlock}>
                  <View
                    style={[
                      styles.galleryFrame,
                      { width: safeImageWidth, height: galleryHeight },
                    ]}
                  >
                    {imageUris.length > 0 ? (
                      <Animated.ScrollView
                        key={imageKey}
                        horizontal
                        pagingEnabled
                        showsHorizontalScrollIndicator={false}
                        scrollEventThrottle={16}
                        onScroll={Animated.event(
                          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                          { useNativeDriver: false },
                        )}
                        onMomentumScrollEnd={handleGalleryScroll}
                        onScrollEndDrag={handleGalleryScroll}
                      >
                        {imageUris.map((uri, index) => (
                          <View
                            key={`${uri}-${index}`}
                            style={[
                              styles.slide,
                              { width: safeImageWidth, height: galleryHeight },
                            ]}
                          >
                            <Image
                              source={{ uri }}
                              style={styles.slideImage}
                              resizeMode="contain"
                            />
                          </View>
                        ))}
                      </Animated.ScrollView>
                    ) : (
                      <ProductThumbnail
                        style={{ width: safeImageWidth, height: galleryHeight }}
                        iconSize={40}
                      />
                    )}

                    <View style={styles.badgeOverlay}>
                      <PriceBadge product={product} size="md" />
                    </View>

                    {hasMultipleImages && (
                      <View style={styles.counterBadge}>
                        <Text style={styles.counterText}>
                          {activeImageIndex + 1} / {imageUris.length}
                        </Text>
                      </View>
                    )}
                  </View>

                  {hasMultipleImages && (
                    <View style={styles.pagination}>
                      {imageUris.map((_, index) => (
                        <View key={index} style={styles.paginationSlot}>
                          <View style={styles.paginationDot} />
                        </View>
                      ))}
                      <Animated.View
                        style={[
                          styles.activeDot,
                          {
                            width: indicatorWidth,
                            transform: [{ translateX: indicatorTranslateX }],
                          },
                        ]}
                      />
                    </View>
                  )}
                </View>

                {/* Title & tags */}
                <View style={styles.titleBlock}>
                  <View style={styles.tagsRow}>
                    <View style={styles.categoryPill}>
                      <Text style={styles.categoryPillText}>
                        {product.category}
                      </Text>
                    </View>
                    <View style={styles.typePill}>
                      <Text style={styles.typePillText}>
                        {getTypeLabel(product.type)}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.productTitle}>{product.title}</Text>
                </View>

                {/* Description */}
                <View style={styles.sectionCard}>
                  <Text style={styles.sectionLabel}>Description</Text>
                  <Text style={styles.description}>{product.description}</Text>
                </View>

                {/* Details */}
                <View style={styles.sectionCard}>
                  <View style={styles.detailRow}>
                    <Sparkles size={16} color="#5F5A55" strokeWidth={2} />
                    <Text style={styles.detailLabel}>Condition</Text>
                    <Text style={styles.detailValue}>{product.condition}</Text>
                  </View>

                  <View style={styles.detailDivider} />

                  <View style={styles.detailRow}>
                    <User size={16} color="#5F5A55" strokeWidth={2} />
                    <Text style={styles.detailLabel}>Seller</Text>
                    <Text style={styles.detailHighlight}>{product.seller}</Text>
                  </View>

                  <View style={styles.detailDivider} />

                  <View style={styles.detailRow}>
                    <MapPin size={16} color="#5F5A55" strokeWidth={2} />
                    <Text style={styles.detailLabel}>Pickup</Text>
                    <Text style={styles.detailValue} numberOfLines={2}>
                      {product.location}
                    </Text>
                  </View>

                  <View style={styles.detailDivider} />

                  <View style={styles.detailRow}>
                    <Phone size={16} color="#5F5A55" strokeWidth={2} />
                    <Text style={styles.detailLabel}>Phone</Text>
                    <Text style={styles.detailHighlight}>{product.phone}</Text>
                  </View>
                </View>
              </ScrollView>

              <View style={styles.footer}>
                {isOwnProduct ? (
                  <View style={styles.ownNotice}>
                    <Text style={styles.ownNoticeText}>
                      This is your published listing
                    </Text>
                  </View>
                ) : (
                  <Pressable
                    onPress={() => onAction(product)}
                    accessibilityRole="button"
                    style={({ pressed }) => [
                      styles.primaryBtn,
                      pressed && styles.pressed,
                    ]}
                  >
                    {product.type === "swap" ? (
                      <Repeat size={18} color="#FFFFFF" strokeWidth={2.2} />
                    ) : (
                      <Phone size={18} color="#FFFFFF" strokeWidth={2.2} />
                    )}
                    <Text style={styles.primaryBtnText}>
                      {product.type === "swap"
                        ? "Propose exchange"
                        : "Contact seller"}
                    </Text>
                  </Pressable>
                )}
              </View>
            </>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(23, 22, 26, 0.52)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "#F6F5F0",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 18,
    paddingTop: 10,
    maxHeight: "92%",
    shadowColor: "#17161A",
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: -8 },
    elevation: 16,
  },
  handleWrap: {
    alignItems: "center",
    paddingBottom: 12,
  },
  handle: {
    width: 40,
    height: 4.5,
    borderRadius: 999,
    backgroundColor: "#DDD8CF",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
    paddingHorizontal: 2,
  },
  headerTitle: {
    fontFamily: "Onest_800ExtraBold",
    fontSize: 22,
    color: "#17161A",
    letterSpacing: -0.5,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#EAE6DE",
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    gap: 14,
    paddingBottom: 10,
  },
  galleryBlock: {
    alignItems: "center",
  },
  galleryFrame: {
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "#EFECE6",
    position: "relative",
  },
  slide: {
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#EFECE6",
  },
  slideImage: {
    width: "100%",
    height: "100%",
  },
  badgeOverlay: {
    position: "absolute",
    top: 12,
    left: 12,
  },
  counterBadge: {
    position: "absolute",
    right: 12,
    bottom: 12,
    backgroundColor: "rgba(23, 22, 26, 0.72)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  counterText: {
    fontFamily: "Onest_700Bold",
    fontSize: 11.5,
    color: "#FFFFFF",
    fontVariant: ["tabular-nums"],
  },
  pagination: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    height: 12,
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
    backgroundColor: "#D4CFC7",
  },
  activeDot: {
    position: "absolute",
    left: 0,
    top: 2.5,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    backgroundColor: "#003C7D",
  },
  titleBlock: {
    gap: 8,
    paddingHorizontal: 2,
  },
  tagsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  categoryPill: {
    backgroundColor: "#EAF1FA",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  categoryPillText: {
    fontFamily: "Onest_700Bold",
    fontSize: 12,
    color: "#003C7D",
  },
  typePill: {
    backgroundColor: "#EFECE6",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  typePillText: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 12,
    color: "#5F5A55",
  },
  productTitle: {
    fontFamily: "Onest_800ExtraBold",
    fontSize: 22,
    lineHeight: 27,
    color: "#17161A",
    letterSpacing: -0.4,
  },
  sectionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#EAE7E0",
    padding: 14,
    gap: 8,
  },
  sectionLabel: {
    fontFamily: "Onest_700Bold",
    fontSize: 13.5,
    color: "#5F5A55",
  },
  description: {
    fontFamily: "Onest_400Regular",
    fontSize: 14.5,
    lineHeight: 21,
    color: "#17161A",
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 3,
  },
  detailLabel: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 13.5,
    color: "#6B665F",
    width: 74,
  },
  detailValue: {
    flex: 1,
    fontFamily: "Onest_600SemiBold",
    fontSize: 14,
    color: "#17161A",
    textAlign: "right",
  },
  detailHighlight: {
    flex: 1,
    fontFamily: "Onest_700Bold",
    fontSize: 14,
    color: "#003C7D",
    textAlign: "right",
  },
  detailDivider: {
    height: 1,
    backgroundColor: "#F1EEE8",
  },
  footer: {
    paddingTop: 14,
  },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 52,
    borderRadius: 16,
    backgroundColor: "#003C7D",
  },
  primaryBtnText: {
    fontFamily: "Onest_700Bold",
    fontSize: 15.5,
    color: "#FFFFFF",
  },
  ownNotice: {
    height: 46,
    borderRadius: 14,
    backgroundColor: "#EFECE6",
    alignItems: "center",
    justifyContent: "center",
  },
  ownNoticeText: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 13.5,
    color: "#5F5A55",
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },
});
