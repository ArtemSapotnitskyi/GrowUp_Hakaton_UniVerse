
import {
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

import type { ProductType } from "../../types/product";
import type { ListingImage } from "../../types/shop";

type CreateListingModalProps = {
  visible: boolean;
  onClose: () => void;
  onPublish: () => void;
  isPublishing: boolean;

  categories: readonly string[];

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
  getTypeLabel: (value: ProductType) => string;

  price: string;
  onChangePrice: (value: string) => void;

  condition: string;
  onChangeCondition: (value: string) => void;

  location: string;
  onChangeLocation: (value: string) => void;

  phone: string;
  onChangePhone: (value: string) => void;
};

export default function CreateListingModal({
  visible,
  onClose,
  onPublish,
  isPublishing,
  categories,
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
  getTypeLabel,
  price,
  onChangePrice,
  condition,
  onChangeCondition,
  location,
  onChangeLocation,
  phone,
  onChangePhone,
}: CreateListingModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.modalOverlay}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.modalSheet}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Create listing</Text>

            <Pressable
              style={styles.closeButton}
              onPress={onClose}
              disabled={isPublishing}
            >
              <Text style={styles.closeButtonText}>×</Text>
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.modalContent}
          >
            <Text style={styles.fieldLabel}>Photos</Text>

            <View style={styles.photoGrid}>
              {images.map((image) => (
                <View
                  key={image.uri}
                  style={styles.selectedPhotoContainer}
                >
                  <Image
                    source={{ uri: image.uri }}
                    style={styles.selectedPhoto}
                  />

                  <Pressable
                    style={styles.removePhotoButton}
                    onPress={() => onRemoveImage(image.uri)}
                    disabled={isPublishing}
                  >
                    <Text style={styles.removePhotoText}>×</Text>
                  </Pressable>
                </View>
              ))}

              {images.length < 5 && (
                <Pressable
                  style={styles.addPhotoButton}
                  onPress={onPickImages}
                  disabled={isPublishing}
                >
                  <Text style={styles.addPhotoIcon}>+</Text>
                  <Text style={styles.addPhotoText}>Add photo</Text>
                </Pressable>
              )}
            </View>

            <Text style={styles.fieldLabel}>Product title</Text>
            <TextInput
              style={styles.input}
              placeholder="What are you offering?"
              placeholderTextColor="#99938D"
              value={title}
              onChangeText={onChangeTitle}
              editable={!isPublishing}
            />

            <Text style={styles.fieldLabel}>Description</Text>
            <TextInput
              style={[styles.input, styles.descriptionInput]}
              placeholder="Describe your product..."
              placeholderTextColor="#99938D"
              value={description}
              onChangeText={onChangeDescription}
              multiline
              textAlignVertical="top"
              editable={!isPublishing}
            />

            <Text style={styles.fieldLabel}>Category</Text>
            <View style={styles.optionWrap}>
              {categories
                .filter((item) => item !== "All")
                .map((item) => (
                  <Pressable
                    key={item}
                    onPress={() => onChangeCategory(item)}
                    disabled={isPublishing}
                    style={[
                      styles.optionButton,
                      category === item && styles.optionButtonActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        category === item && styles.optionTextActive,
                      ]}
                    >
                      {item}
                    </Text>
                  </Pressable>
                ))}
            </View>

            <Text style={styles.fieldLabel}>Listing type</Text>
            <View style={styles.optionWrap}>
              {(["sale", "free", "swap"] as ProductType[]).map((item) => (
                <Pressable
                  key={item}
                  onPress={() => onChangeType(item)}
                  disabled={isPublishing}
                  style={[
                    styles.optionButton,
                    type === item && styles.optionButtonActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.optionText,
                      type === item && styles.optionTextActive,
                    ]}
                  >
                    {getTypeLabel(item)}
                  </Text>
                </Pressable>
              ))}
            </View>

            {type === "sale" && (
              <>
                <Text style={styles.fieldLabel}>Price in Coins</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter price"
                  placeholderTextColor="#99938D"
                  value={price}
                  onChangeText={(value) =>
                    onChangePrice(value.replace(/[^0-9]/g, ""))
                  }
                  keyboardType="number-pad"
                  editable={!isPublishing}
                />
              </>
            )}

            {type === "swap" && (
              <View style={styles.swapInfo}>
                <Text style={styles.swapInfoTitle}>
                  Exchange listing
                </Text>
                <Text style={styles.swapInfoText}>
                  After publishing, you will be able to browse other
                  students' exchange listings and propose an exchange.
                </Text>
              </View>
            )}

            <Text style={styles.fieldLabel}>Condition</Text>
            <View style={styles.optionWrap}>
              {["New", "Like new", "Good", "Used"].map((item) => (
                <Pressable
                  key={item}
                  onPress={() => onChangeCondition(item)}
                  disabled={isPublishing}
                  style={[
                    styles.optionButton,
                    condition === item && styles.optionButtonActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.optionText,
                      condition === item && styles.optionTextActive,
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.fieldLabel}>Pickup location</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Student Dormitory"
              placeholderTextColor="#99938D"
              value={location}
              onChangeText={onChangeLocation}
              editable={!isPublishing}
            />

            <Text style={styles.fieldLabel}>Contact phone number *</Text>
            <TextInput
              style={styles.input}
              placeholder="+48 123 456 789"
              placeholderTextColor="#99938D"
              value={phone}
              onChangeText={onChangePhone}
              keyboardType="phone-pad"
              editable={!isPublishing}
            />

            <Text style={styles.phoneNote}>
              Your phone number will be visible in the listing details.
            </Text>

            <Pressable
              style={[
                styles.actionButton,
                isPublishing && styles.actionButtonDisabled,
              ]}
              onPress={onPublish}
              disabled={isPublishing}
            >
              <Text style={styles.actionButtonText}>
                {isPublishing ? "Publishing..." : "Publish listing"}
              </Text>
            </Pressable>

            <Text style={styles.formNote}>
              Your listing will be visible to other students.
            </Text>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: "#F6F5F0",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    maxHeight: "92%",
    paddingTop: 20,
    overflow: "hidden",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 15,
    paddingTop: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E2DC",
  },
  modalTitle: {
    color: "#17161A",
    fontSize: 20,
    fontWeight: "700",
    fontFamily: "Onest_600SemiBold",
  },
  closeButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#E8E6E0",
    alignItems: "center",
    justifyContent: "center",
  },
  closeButtonText: {
    fontSize: 25,
    color: "#17161A",
    lineHeight: 29,
  },
  modalContent: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 35,
  },
  fieldLabel: {
    color: "#17161A",
    fontSize: 14,
    fontWeight: "700",
    marginTop: 17,
    marginBottom: 9,
    fontFamily: "Onest_600SemiBold",
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DCE2EA",
    borderRadius: 13,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 14,
    color: "#17161A",
    fontFamily: "Onest_400Regular",
  },
  descriptionInput: {
    minHeight: 100,
  },
  photoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  selectedPhotoContainer: {
    width: 90,
    height: 90,
    borderRadius: 12,
    overflow: "hidden",
  },
  selectedPhoto: {
    width: "100%",
    height: "100%",
  },
  removePhotoButton: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 23,
    height: 23,
    borderRadius: 12,
    backgroundColor: "#003C7D",
    alignItems: "center",
    justifyContent: "center",
  },
  removePhotoText: {
    color: "#FFFFFF",
    fontSize: 19,
    lineHeight: 22,
  },
  addPhotoButton: {
    width: 90,
    height: 90,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#003C7D",
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  addPhotoIcon: {
    color: "#003C7D",
    fontSize: 27,
    fontWeight: "400",
  },
  addPhotoText: {
    color: "#003C7D",
    fontSize: 10,
    fontWeight: "600",
  },
  optionWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
  },
  optionButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#003C7D",
  },
  optionButtonActive: {
    backgroundColor: "#003C7D",
    borderColor: "#FFFFFF",
    shadowColor: "#003C7D",
    shadowOpacity: 0.6,
    shadowRadius: 4,
    elevation: 3,
  },
  optionText: {
    color: "#003C7D",
    fontSize: 12,
    fontWeight: "600",
    fontFamily: "Onest_600SemiBold",
  },
  optionTextActive: {
    color: "#FFFFFF",
  },
  swapInfo: {
    marginTop: 15,
    padding: 13,
    backgroundColor: "#EEE8DF",
    borderRadius: 12,
  },
  swapInfoTitle: {
    fontSize: 13,
    color: "#8A633A",
    fontWeight: "700",
    marginBottom: 5,
  },
  swapInfoText: {
    fontSize: 12,
    color: "#625D57",
    lineHeight: 18,
  },
  phoneNote: {
    color: "#89837D",
    fontSize: 11,
    marginTop: 7,
  },
  actionButton: {
    alignSelf: "stretch",
    backgroundColor: "#003C7D",
    borderRadius: 13,
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginTop: 12,
    borderWidth: 1,
    borderColor: "#FFFFFF",
    shadowColor: "#003C7D",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.65,
    shadowRadius: 4,
    elevation: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  actionButtonDisabled: {
    opacity: 0.6,
  },
  actionButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
    fontFamily: "Onest_600SemiBold",
    textAlign: "center",
  },
  formNote: {
    color: "#89837D",
    textAlign: "center",
    fontSize: 11,
    marginTop: 12,
  },
});
