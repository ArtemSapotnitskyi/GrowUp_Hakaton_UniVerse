import React from "react";
import {
  Image,
  StyleSheet,
  Text,
  View,
  type ImageStyle,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { Package, Search } from "lucide-react-native";
import type { Product } from "../types";
import { getPriceLabel } from "../utils/shopHelpers";

export function ShopCoinIcon({ size = 14 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 22 22" fill="none">
      <Circle cx={11} cy={11} r={9.5} fill="#D09312" />
      <Circle
        cx={11}
        cy={11}
        r={5.3}
        fill="#D09312"
        stroke="#FBF0D4"
        strokeWidth={2}
      />
    </Svg>
  );
}

export function ModalCloseIcon({ color = "#17161A" }: { color?: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6 6L18 18M18 6L6 18"
        stroke={color}
        strokeWidth={2.4}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function ClearInputIcon() {
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
      <Path
        d="M7 7L17 17M17 7L7 17"
        stroke="#5F5A55"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
    </Svg>
  );
}

interface ProductThumbnailProps {
  uri?: string;
  style?: StyleProp<ViewStyle>;
  imageStyle?: StyleProp<ImageStyle>;
  iconSize?: number;
}

export function ProductThumbnail({
  uri,
  style,
  imageStyle,
  iconSize = 26,
}: ProductThumbnailProps) {
  if (uri) {
    return (
      <View style={[styles.thumbWrap, style]}>
        <Image
          source={{ uri }}
          style={[styles.thumbImage, imageStyle]}
          resizeMode="cover"
        />
      </View>
    );
  }

  return (
    <View style={[styles.thumbWrap, styles.thumbPlaceholder, style]}>
      <Package size={iconSize} color="#9A948C" strokeWidth={1.8} />
    </View>
  );
}

interface PriceBadgeProps {
  product: Product;
  size?: "sm" | "md";
}

export function PriceBadge({ product, size = "sm" }: PriceBadgeProps) {
  const isSale = product.type === "sale";
  const isFree = product.type === "free";
  const isMd = size === "md";

  return (
    <View
      style={[
        styles.badge,
        isMd && styles.badgeMd,
        isSale && styles.saleBadge,
        isFree && styles.freeBadge,
        !isSale && !isFree && styles.swapBadge,
      ]}
    >
      {isSale && <ShopCoinIcon size={isMd ? 16 : 13} />}
      <Text
        style={[
          styles.badgeText,
          isMd && styles.badgeTextMd,
          isSale && styles.saleBadgeText,
          isFree && styles.freeBadgeText,
          !isSale && !isFree && styles.swapBadgeText,
        ]}
      >
        {isSale ? `${product.price}` : getPriceLabel(product)}
      </Text>
    </View>
  );
}

interface ShopEmptyStateProps {
  title?: string;
  message?: string;
  variant?: "search" | "box";
}

export function ShopEmptyState({
  title = "No products found",
  message = "Try changing your search or filters.",
  variant = "search",
}: ShopEmptyStateProps) {
  const Icon = variant === "box" ? Package : Search;

  return (
    <View style={styles.emptyCard}>
      <View style={styles.emptyIconWrap}>
        <Icon size={24} color="#003C7D" strokeWidth={2} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyMessage}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  thumbWrap: {
    backgroundColor: "#EFECE6",
    overflow: "hidden",
  },
  thumbImage: {
    width: "100%",
    height: "100%",
  },
  thumbPlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  badgeMd: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 14,
    gap: 6,
  },
  saleBadge: {
    backgroundColor: "#FBF0D4",
  },
  freeBadge: {
    backgroundColor: "#EAF7EE",
  },
  swapBadge: {
    backgroundColor: "#FCEFD9",
  },
  badgeText: {
    fontFamily: "Onest_700Bold",
    fontSize: 12,
    fontVariant: ["tabular-nums"],
  },
  badgeTextMd: {
    fontSize: 14,
  },
  saleBadgeText: {
    color: "#6D4900",
  },
  freeBadgeText: {
    color: "#15803D",
  },
  swapBadgeText: {
    color: "#A15C00",
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#EAE7E0",
    paddingVertical: 30,
    paddingHorizontal: 20,
    alignItems: "center",
    gap: 6,
  },
  emptyIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: "#EAF1FA",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptyTitle: {
    fontFamily: "Onest_700Bold",
    fontSize: 16,
    color: "#17161A",
    textAlign: "center",
  },
  emptyMessage: {
    fontFamily: "Onest_400Regular",
    fontSize: 13.5,
    lineHeight: 19,
    color: "#6B665F",
    textAlign: "center",
  },
});
