import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ImagePlus, X } from "lucide-react-native";
import NotificationBanner from "@/components/ui/NotificationBanner/NotificationBanner";
import { LISTING_CATEGORIES, LISTING_TYPES, PRODUCT_CONDITIONS } from "../data";
import type { ListingImage, ProductType, ShopModalBanner } from "../types";
import { getTypeLabel } from "../utils/shopHelpers";
import { ClearInputIcon, ModalCloseIcon } from "./ShopShared";

interface CreateListingModalProps {
  visible: boolean;
  onClose: () => void;
  onPublish: () => void;
  isPublishing: boolean;
  isPickingImages: boolean;
  banner: ShopModalBanner | null;
  onDismissBanner: () => void;

  images: ListingImage[];
  onPickImages: () => void;
  onRemoveImage: (uri: string) => void;

  title: string;
  onChangeTitle: (value: string) => void;

  description: string;
  onChangeDescription: (value: string) => void;

  category: string;
  onChangeCategory: (value: string) => void;

  type: ProductType;
  onChangeType: (value: ProductType) => void;

  price: string;
  onChangePrice: (value: string) => void;

  condition: string;
  onChangeCondition: (value: string) => void;

  location: string;
  onChangeLocation: (value: string) => void;

  phone: string;
  onChangePhone: (value: string) => void;
}

type FieldKey = "title" | "description" | "price" | "location" | "phone";

export default function CreateListingModal({
  visible,
  onClose,
  onPublish,
  isPublishing,
  isPickingImages,
  banner,
  onDismissBanner,
  images,
  onPickImages,
  onRemoveImage,
  title,
  onChangeTitle,
  description,
  onChangeDescription,
  category,
  onChangeCategory,
  type,
  onChangeType,
  price,
  onChangePrice,
  condition,
  onChangeCondition,
  location,
  onChangeLocation,
  phone,
  onChangePhone,
}: CreateListingModalProps) {
  const insets = useSafeAreaInsets();
  const slideAnim = useRef(new Animated.Value(32)).current;
  const [focusedField, setFocusedField] = useState<FieldKey | null>(null);

  useEffect(() => {
    if (visible) {
      setFocusedField(null);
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

  const handleClose = () => {
    if (isPublishing) return;
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <View style={styles.modalRoot}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.overlay}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={handleClose}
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
                <Text style={styles.title}>Create Listing</Text>
                <Text style={styles.subtitle}>
                  Share an item to sell, give away, or swap on campus
                </Text>
              </View>

              <Pressable
                onPress={handleClose}
                disabled={isPublishing}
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
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.body}
            >
              {/* Photos */}
              <View style={styles.fieldBlock}>
                <View style={styles.fieldHeaderRow}>
                  <Text style={styles.fieldLabel}>Photos</Text>
                  <Text style={styles.counterText}>{images.length}/5</Text>
                </View>

                <View style={styles.photoGrid}>
                  {images.map((image) => (
                    <View key={image.uri} style={styles.photoTile}>
                      <Image
                        source={{ uri: image.uri }}
                        style={styles.photoImg}
                        resizeMode="cover"
                      />
                      <Pressable
                        onPress={() => onRemoveImage(image.uri)}
                        disabled={isPublishing}
                        accessibilityRole="button"
                        accessibilityLabel="Remove photo"
                        style={styles.removePhotoBtn}
                      >
                        <X size={13} color="#FFFFFF" strokeWidth={2.5} />
                      </Pressable>
                    </View>
                  ))}

                  {images.length < 5 && (
                    <Pressable
                      onPress={onPickImages}
                      disabled={isPublishing || isPickingImages}
                      accessibilityRole="button"
                      accessibilityLabel="Add photo"
                      style={({ pressed }) => [
                        styles.addPhotoBtn,
                        pressed && styles.pressed,
                      ]}
                    >
                      {isPickingImages ? (
                        <ActivityIndicator size="small" color="#003C7D" />
                      ) : (
                        <>
                          <ImagePlus
                            size={22}
                            color="#003C7D"
                            strokeWidth={2}
                          />
                          <Text style={styles.addPhotoText}>Add photo</Text>
                        </>
                      )}
                    </Pressable>
                  )}
                </View>
              </View>

              {/* Title */}
              <View style={styles.fieldBlock}>
                <Text style={styles.fieldLabel}>Product title</Text>
                <View
                  style={[
                    styles.inputWrap,
                    focusedField === "title" && styles.inputWrapFocused,
                  ]}
                >
                  <TextInput
                    style={styles.input}
                    placeholder="What are you offering?"
                    placeholderTextColor="#9A948C"
                    value={title}
                    onChangeText={(val) => {
                      onChangeTitle(val);
                      if (banner) onDismissBanner();
                    }}
                    onFocus={() => setFocusedField("title")}
                    onBlur={() => setFocusedField(null)}
                    maxLength={120}
                    editable={!isPublishing}
                  />
                  {title.length > 0 && !isPublishing && (
                    <Pressable
                      onPress={() => onChangeTitle("")}
                      hitSlop={8}
                      style={styles.clearBtn}
                    >
                      <ClearInputIcon />
                    </Pressable>
                  )}
                </View>
              </View>

              {/* Description */}
              <View style={styles.fieldBlock}>
                <Text style={styles.fieldLabel}>Description</Text>
                <View
                  style={[
                    styles.inputWrap,
                    styles.multilineWrap,
                    focusedField === "description" && styles.inputWrapFocused,
                  ]}
                >
                  <TextInput
                    style={[styles.input, styles.multilineInput]}
                    placeholder="Describe your product..."
                    placeholderTextColor="#9A948C"
                    value={description}
                    onChangeText={(val) => {
                      onChangeDescription(val);
                      if (banner) onDismissBanner();
                    }}
                    onFocus={() => setFocusedField("description")}
                    onBlur={() => setFocusedField(null)}
                    maxLength={2000}
                    multiline
                    textAlignVertical="top"
                    editable={!isPublishing}
                  />
                </View>
              </View>

              {/* Category */}
              <View style={styles.fieldBlock}>
                <Text style={styles.fieldLabel}>Category</Text>
                <View style={styles.optionWrap}>
                  {LISTING_CATEGORIES.map((item) => {
                    const active = category === item;
                    return (
                      <Pressable
                        key={item}
                        onPress={() => onChangeCategory(item)}
                        disabled={isPublishing}
                        style={({ pressed }) => [
                          styles.optionChip,
                          active && styles.optionChipActive,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Text
                          style={[
                            styles.optionText,
                            active && styles.optionTextActive,
                          ]}
                        >
                          {item}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Listing type */}
              <View style={styles.fieldBlock}>
                <Text style={styles.fieldLabel}>Listing type</Text>
                <View style={styles.optionWrap}>
                  {LISTING_TYPES.map((item) => {
                    const active = type === item;
                    return (
                      <Pressable
                        key={item}
                        onPress={() => onChangeType(item)}
                        disabled={isPublishing}
                        style={({ pressed }) => [
                          styles.optionChip,
                          active && styles.optionChipActive,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Text
                          style={[
                            styles.optionText,
                            active && styles.optionTextActive,
                          ]}
                        >
                          {getTypeLabel(item)}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {type === "sale" && (
                <View style={styles.fieldBlock}>
                  <Text style={styles.fieldLabel}>Price in Coins</Text>
                  <View
                    style={[
                      styles.inputWrap,
                      focusedField === "price" && styles.inputWrapFocused,
                    ]}
                  >
                    <TextInput
                      style={styles.input}
                      placeholder="e.g. 25"
                      placeholderTextColor="#9A948C"
                      value={price}
                      onChangeText={(value) => {
                        onChangePrice(value.replace(/[^0-9]/g, ""));
                        if (banner) onDismissBanner();
                      }}
                      onFocus={() => setFocusedField("price")}
                      onBlur={() => setFocusedField(null)}
                      keyboardType="number-pad"
                      maxLength={7}
                      editable={!isPublishing}
                    />
                  </View>
                </View>
              )}

              {type === "swap" && (
                <View style={styles.swapInfoCard}>
                  <Text style={styles.swapInfoTitle}>Exchange listing</Text>
                  <Text style={styles.swapInfoText}>
                    Other students will see your item as available for swap and
                    you can propose exchanges on other swap listings.
                  </Text>
                </View>
              )}

              {/* Condition */}
              <View style={styles.fieldBlock}>
                <Text style={styles.fieldLabel}>Condition</Text>
                <View style={styles.optionWrap}>
                  {PRODUCT_CONDITIONS.map((item) => {
                    const active = condition === item;
                    return (
                      <Pressable
                        key={item}
                        onPress={() => onChangeCondition(item)}
                        disabled={isPublishing}
                        style={({ pressed }) => [
                          styles.optionChip,
                          active && styles.optionChipActive,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Text
                          style={[
                            styles.optionText,
                            active && styles.optionTextActive,
                          ]}
                        >
                          {item}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Pickup location */}
              <View style={styles.fieldBlock}>
                <Text style={styles.fieldLabel}>Pickup location</Text>
                <View
                  style={[
                    styles.inputWrap,
                    focusedField === "location" && styles.inputWrapFocused,
                  ]}
                >
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. Student Dormitory"
                    placeholderTextColor="#9A948C"
                    value={location}
                    onChangeText={(val) => {
                      onChangeLocation(val);
                      if (banner) onDismissBanner();
                    }}
                    onFocus={() => setFocusedField("location")}
                    onBlur={() => setFocusedField(null)}
                    maxLength={200}
                    editable={!isPublishing}
                  />
                  {location.length > 0 && !isPublishing && (
                    <Pressable
                      onPress={() => onChangeLocation("")}
                      hitSlop={8}
                      style={styles.clearBtn}
                    >
                      <ClearInputIcon />
                    </Pressable>
                  )}
                </View>
              </View>

              {/* Phone */}
              <View style={styles.fieldBlock}>
                <Text style={styles.fieldLabel}>Contact phone number</Text>
                <View
                  style={[
                    styles.inputWrap,
                    focusedField === "phone" && styles.inputWrapFocused,
                  ]}
                >
                  <TextInput
                    style={styles.input}
                    placeholder="+48 123 456 789"
                    placeholderTextColor="#9A948C"
                    value={phone}
                    onChangeText={(val) => {
                      onChangePhone(val);
                      if (banner) onDismissBanner();
                    }}
                    onFocus={() => setFocusedField("phone")}
                    onBlur={() => setFocusedField(null)}
                    keyboardType="phone-pad"
                    maxLength={32}
                    editable={!isPublishing}
                  />
                  {phone.length > 0 && !isPublishing && (
                    <Pressable
                      onPress={() => onChangePhone("")}
                      hitSlop={8}
                      style={styles.clearBtn}
                    >
                      <ClearInputIcon />
                    </Pressable>
                  )}
                </View>
                <Text style={styles.helperText}>
                  Your phone number will be visible in the listing details.
                </Text>
              </View>
            </ScrollView>

            <View style={styles.footer}>
              <Pressable
                onPress={onPublish}
                disabled={isPublishing || isPickingImages}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.primaryBtn,
                  (isPublishing || isPickingImages) &&
                    styles.primaryBtnDisabled,
                  pressed && !isPublishing && styles.pressed,
                ]}
              >
                {isPublishing ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.primaryBtnText}>Publish listing</Text>
                )}
              </Pressable>
            </View>
          </Animated.View>
        </KeyboardAvoidingView>

        <NotificationBanner
          triggerKey={banner?.id}
          visible={Boolean(banner)}
          title={banner?.title}
          message={banner?.message ?? null}
          variant={banner?.variant ?? "error"}
          onHide={onDismissBanner}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
  },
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
    fontSize: 23,
    lineHeight: 28,
    color: "#17161A",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: "Onest_400Regular",
    fontSize: 13.5,
    lineHeight: 18,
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
    gap: 16,
    paddingTop: 4,
    paddingBottom: 10,
  },
  fieldBlock: {
    gap: 8,
  },
  fieldHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  fieldLabel: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 13.5,
    color: "#5F5A55",
  },
  counterText: {
    fontFamily: "Onest_400Regular",
    fontSize: 12.5,
    color: "#8B857D",
    fontVariant: ["tabular-nums"],
  },
  photoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  photoTile: {
    width: 84,
    height: 84,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "#EFECE6",
    position: "relative",
  },
  photoImg: {
    width: "100%",
    height: "100%",
  },
  removePhotoBtn: {
    position: "absolute",
    top: 5,
    right: 5,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "rgba(23, 22, 26, 0.72)",
    alignItems: "center",
    justifyContent: "center",
  },
  addPhotoBtn: {
    width: 84,
    height: 84,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#C5DAF4",
    borderStyle: "dashed",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  addPhotoText: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 11,
    color: "#003C7D",
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: "#E7E3DC",
    paddingLeft: 15,
    paddingRight: 10,
    height: 52,
    gap: 8,
  },
  multilineWrap: {
    height: 110,
    alignItems: "flex-start",
    paddingVertical: 12,
  },
  inputWrapFocused: {
    borderColor: "#003C7D",
  },
  input: {
    flex: 1,
    fontFamily: "Onest_600SemiBold",
    fontSize: 15,
    color: "#17161A",
    paddingVertical: 0,
  },
  multilineInput: {
    height: "100%",
    fontFamily: "Onest_400Regular",
    lineHeight: 21,
  },
  clearBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#EFECE6",
    alignItems: "center",
    justifyContent: "center",
  },
  optionWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  optionChip: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#E7E3DC",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  optionChipActive: {
    backgroundColor: "#003C7D",
    borderColor: "#003C7D",
  },
  optionText: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 13,
    color: "#5F5A55",
  },
  optionTextActive: {
    color: "#FFFFFF",
  },
  swapInfoCard: {
    backgroundColor: "#FCEFD9",
    borderRadius: 14,
    padding: 13,
    gap: 4,
  },
  swapInfoTitle: {
    fontFamily: "Onest_700Bold",
    fontSize: 13.5,
    color: "#A15C00",
  },
  swapInfoText: {
    fontFamily: "Onest_400Regular",
    fontSize: 12.5,
    lineHeight: 18,
    color: "#6B5636",
  },
  helperText: {
    fontFamily: "Onest_400Regular",
    fontSize: 12.5,
    color: "#8B857D",
    marginTop: -2,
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
    opacity: 0.45,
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
