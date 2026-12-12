
import {
    Image,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

import type { Product } from "../../types/product";

type OfferModalProps = {
  visible: boolean;
  targetProduct: Product | null;
  myProducts: Product[];
  selectedOfferId: number | null;
  onSelectOffer: (id: number) => void;
  onClose: () => void;
  onSendOffer: () => void;
};

export default function OfferModal({
  visible,
  targetProduct,
  myProducts,
  selectedOfferId,
  onSelectOffer,
  onClose,
  onSendOffer,
}: OfferModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.headerText}>
              <Text style={styles.title}>
                Propose an exchange
              </Text>

              <Text style={styles.subtitle}>
                Choose one of your listings to offer.
              </Text>
            </View>

            <Pressable
              style={styles.closeButton}
              onPress={onClose}
            >
              <Text style={styles.closeButtonText}>×</Text>
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}
          >
            {targetProduct && (
              <View style={styles.targetCard}>
                <Text style={styles.targetLabel}>
                  YOU WANT
                </Text>

                <View style={styles.targetContent}>
                  <Image
                    source={{ uri: targetProduct.images[0] }}
                    style={styles.targetImage}
                    resizeMode="cover"
                  />

                  <View style={styles.targetInfo}>
                    <Text style={styles.targetTitle}>
                      {targetProduct.title}
                    </Text>

                    <Text style={styles.targetSeller}>
                      By {targetProduct.seller}
                    </Text>
                  </View>
                </View>
              </View>
            )}

            <Text style={styles.sectionTitle}>
              YOUR LISTINGS
            </Text>

            {myProducts.length > 0 ? (
              myProducts.map((product) => {
                const selected = selectedOfferId === product.id;

                return (
                  <Pressable
                    key={product.id}
                    style={[
                      styles.offerCard,
                      selected && styles.offerCardSelected,
                    ]}
                    onPress={() => onSelectOffer(product.id)}
                  >
                    <Image
                      source={{ uri: product.images[0] }}
                      style={styles.offerImage}
                      resizeMode="cover"
                    />

                    <View style={styles.offerInfo}>
                      <Text style={styles.offerTitle}>
                        {product.title}
                      </Text>

                      <Text style={styles.offerCondition}>
                        {product.condition}
                      </Text>

                      {selected && (
                        <Text style={styles.selectedLabel}>
                          Selected
                        </Text>
                      )}
                    </View>

                    <View
                      style={[
                        styles.radio,
                        selected && styles.radioSelected,
                      ]}
                    >
                      {selected && (
                        <View style={styles.radioInner} />
                      )}
                    </View>
                  </Pressable>
                );
              })
            ) : (
              <View style={styles.emptyState}>
                <Text style={styles.emptyTitle}>
                  No listings available
                </Text>

                <Text style={styles.emptySubtitle}>
                  Create your own exchange listing before proposing
                  an exchange.
                </Text>
              </View>
            )}

            <Pressable
              style={[
                styles.sendButton,
                selectedOfferId === null && styles.sendButtonDisabled,
              ]}
              onPress={onSendOffer}
              disabled={selectedOfferId === null}
            >
              <Text style={styles.sendButtonText}>
                Send exchange offer
              </Text>
            </Pressable>

            <Pressable
              style={styles.cancelButton}
              onPress={onClose}
            >
              <Text style={styles.cancelButtonText}>
                Cancel
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "#F6F5F0",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    maxHeight: "90%",
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 15,
    paddingTop: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E2DC",
  },
  headerText: {
    flex: 1,
  },
  title: {
    color: "#17161A",
    fontSize: 20,
    fontWeight: "700",
    fontFamily: "Onest_600SemiBold",
  },
  subtitle: {
    color: "#77716B",
    fontSize: 11,
    marginTop: 4,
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
    padding: 18,
    paddingBottom: 35,
  },
  targetCard: {
    backgroundColor: "#E7EEF6",
    borderRadius: 14,
    padding: 13,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: "#C9D8E9",
  },
  targetLabel: {
    color: "#003C7D",
    fontSize: 10,
    fontWeight: "800",
    marginBottom: 9,
  },
  targetContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  targetImage: {
    width: 65,
    height: 65,
    borderRadius: 9,
  },
  targetInfo: {
    flex: 1,
    marginLeft: 12,
  },
  targetTitle: {
    color: "#17161A",
    fontSize: 15,
    fontWeight: "700",
  },
  targetSeller: {
    color: "#77716B",
    fontSize: 11,
    marginTop: 5,
  },
  sectionTitle: {
    color: "#17161A",
    fontSize: 13,
    fontWeight: "800",
    marginBottom: 12,
  },
  offerCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#E4E8EF",
    overflow: "hidden",
    marginBottom: 10,
    paddingRight: 13,
  },
  offerCardSelected: {
    borderColor: "#003C7D",
    borderWidth: 2,
    backgroundColor: "#F3F7FC",
  },
  offerImage: {
    width: 82,
    height: 85,
    backgroundColor: "#EAE7E0",
  },
  offerInfo: {
    flex: 1,
    padding: 11,
  },
  offerTitle: {
    color: "#17161A",
    fontSize: 13,
    fontWeight: "700",
  },
  offerCondition: {
    color: "#77716B",
    fontSize: 10,
    marginTop: 5,
  },
  selectedLabel: {
    color: "#003C7D",
    fontSize: 10,
    fontWeight: "800",
    marginTop: 5,
  },
  radio: {
    width: 21,
    height: 21,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: "#A8A39D",
    alignItems: "center",
    justifyContent: "center",
  },
  radioSelected: {
    borderColor: "#003C7D",
  },
  radioInner: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: "#003C7D",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 30,
    paddingHorizontal: 15,
  },
  emptyTitle: {
    color: "#17161A",
    fontSize: 15,
    fontWeight: "700",
  },
  emptySubtitle: {
    color: "#77716B",
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
    marginTop: 7,
  },
  sendButton: {
    backgroundColor: "#003C7D",
    borderRadius: 13,
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 15,
    borderWidth: 1,
    borderColor: "#FFFFFF",
    shadowColor: "#003C7D",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.65,
    shadowRadius: 4,
    elevation: 4,
  },
  sendButtonDisabled: {
    opacity: 0.45,
  },
  sendButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
    fontFamily: "Onest_600SemiBold",
  },
  cancelButton: {
    alignItems: "center",
    paddingVertical: 14,
    marginTop: 5,
  },
  cancelButtonText: {
    color: "#77716B",
    fontSize: 13,
    fontWeight: "600",
  },
});
