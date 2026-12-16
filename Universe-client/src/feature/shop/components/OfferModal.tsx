import React, { useEffect, useRef } from "react";
import {
  Animated,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Product } from "../types";
import { ModalCloseIcon, ProductThumbnail } from "./ShopShared";

interface OfferModalProps {
  visible: boolean;
  targetProduct: Product | null;
  myProducts: Product[];
  selectedOfferId: string | null;
  onSelectOffer: (id: string) => void;
  onClose: () => void;
  onSendOffer: () => void;
}

export default function OfferModal({
  visible,
  targetProduct,
  myProducts,
  selectedOfferId,
  onSelectOffer,
  onClose,
  onSendOffer,
}: OfferModalProps) {
  const insets = useSafeAreaInsets();
  const slideAnim = useRef(new Animated.Value(32)).current;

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

  const canSend = selectedOfferId !== null;

  return (
    <Modal
      visible={visible}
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
          accessibilityLabel="Close modal"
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
            <View style={styles.headerTextWrap}>
              <Text style={styles.title}>Propose Exchange</Text>
              <Text style={styles.subtitle}>
                Choose one of your listings to offer
              </Text>
            </View>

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

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.body}
          >
            {targetProduct && (
              <View style={styles.targetCard}>
                <Text style={styles.targetLabel}>YOU WANT</Text>
                <View style={styles.targetRow}>
                  <ProductThumbnail
                    uri={targetProduct.images[0]}
                    style={styles.targetThumb}
                    iconSize={20}
                  />
                  <View style={styles.targetInfo}>
                    <Text style={styles.targetTitle} numberOfLines={2}>
                      {targetProduct.title}
                    </Text>
                    <Text style={styles.targetSeller} numberOfLines={1}>
                      By {targetProduct.seller}
                    </Text>
                  </View>
                </View>
              </View>
            )}

            <Text style={styles.sectionTitle}>Your listings</Text>

            {myProducts.length > 0 ? (
              <View style={styles.offersList}>
                {myProducts.map((product) => {
                  const selected = selectedOfferId === product.id;

                  return (
                    <Pressable
                      key={product.id}
                      onPress={() => onSelectOffer(product.id)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      style={({ pressed }) => [
                        styles.offerCard,
                        selected && styles.offerCardSelected,
                        pressed && styles.pressed,
                      ]}
                    >
                      <ProductThumbnail
                        uri={product.images[0]}
                        style={styles.offerThumb}
                        iconSize={20}
                      />

                      <View style={styles.offerInfo}>
                        <Text style={styles.offerTitle} numberOfLines={2}>
                          {product.title}
                        </Text>
                        <Text style={styles.offerMeta} numberOfLines={1}>
                          {product.condition} · {product.category}
                        </Text>
                      </View>

                      <View
                        style={[styles.radio, selected && styles.radioSelected]}
                      >
                        {selected && <View style={styles.radioInner} />}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            ) : (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>No listings available</Text>
                <Text style={styles.emptySubtitle}>
                  Publish your own listing first to propose an exchange.
                </Text>
              </View>
            )}
          </ScrollView>

          <View style={styles.footer}>
            <Pressable
              onPress={onSendOffer}
              disabled={!canSend}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.primaryBtn,
                !canSend && styles.primaryBtnDisabled,
                pressed && canSend && styles.pressed,
              ]}
            >
              <Text style={styles.primaryBtnText}>Send exchange offer</Text>
            </Pressable>
          </View>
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
    maxHeight: "88%",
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
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 14,
    paddingHorizontal: 2,
  },
  headerTextWrap: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontFamily: "Onest_800ExtraBold",
    fontSize: 22,
    lineHeight: 27,
    color: "#17161A",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: "Onest_400Regular",
    fontSize: 13.5,
    color: "#6B665F",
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
  targetCard: {
    backgroundColor: "#EAF1FA",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#C5DAF4",
    padding: 13,
    gap: 9,
  },
  targetLabel: {
    fontFamily: "Onest_700Bold",
    fontSize: 11,
    color: "#003C7D",
    letterSpacing: 0.6,
  },
  targetRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  targetThumb: {
    width: 60,
    height: 60,
    borderRadius: 12,
  },
  targetInfo: {
    flex: 1,
    gap: 3,
  },
  targetTitle: {
    fontFamily: "Onest_700Bold",
    fontSize: 15,
    color: "#17161A",
  },
  targetSeller: {
    fontFamily: "Onest_400Regular",
    fontSize: 12.5,
    color: "#5F5A55",
  },
  sectionTitle: {
    fontFamily: "Onest_700Bold",
    fontSize: 14,
    color: "#5F5A55",
  },
  offersList: {
    gap: 10,
  },
  offerCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#EAE7E0",
    padding: 10,
    paddingRight: 14,
    gap: 12,
  },
  offerCardSelected: {
    borderColor: "#003C7D",
    backgroundColor: "#F5F9FF",
  },
  offerThumb: {
    width: 64,
    height: 64,
    borderRadius: 12,
  },
  offerInfo: {
    flex: 1,
    gap: 3,
  },
  offerTitle: {
    fontFamily: "Onest_700Bold",
    fontSize: 14.5,
    color: "#17161A",
  },
  offerMeta: {
    fontFamily: "Onest_400Regular",
    fontSize: 12.5,
    color: "#6B665F",
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: "#C5BFB6",
    alignItems: "center",
    justifyContent: "center",
  },
  radioSelected: {
    borderColor: "#003C7D",
  },
  radioInner: {
    width: 11,
    height: 11,
    borderRadius: 5.5,
    backgroundColor: "#003C7D",
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#EAE7E0",
    padding: 24,
    alignItems: "center",
    gap: 6,
  },
  emptyTitle: {
    fontFamily: "Onest_700Bold",
    fontSize: 15,
    color: "#17161A",
  },
  emptySubtitle: {
    fontFamily: "Onest_400Regular",
    fontSize: 13,
    lineHeight: 19,
    color: "#6B665F",
    textAlign: "center",
  },
  footer: {
    paddingTop: 14,
  },
  primaryBtn: {
    height: 52,
    borderRadius: 16,
    backgroundColor: "#003C7D",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnDisabled: {
    opacity: 0.4,
  },
  primaryBtnText: {
    fontFamily: "Onest_700Bold",
    fontSize: 15.5,
    color: "#FFFFFF",
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },
});
