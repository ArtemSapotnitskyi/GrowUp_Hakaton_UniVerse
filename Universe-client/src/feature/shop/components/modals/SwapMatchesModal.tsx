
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

type SwapMatchesModalProps = {
  visible: boolean;
  product: Product | null;
  matches: Product[];
  onClose: () => void;
  onProposeExchange: (product: Product) => void;
};

export default function SwapMatchesModal({
  visible,
  product,
  matches,
  onClose,
  onProposeExchange,
}: SwapMatchesModalProps) {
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
            <View style={styles.headerText}>
              <Text style={styles.title}>
                Exchange matches
              </Text>
              <Text style={styles.subtitle}>
                Find something you would like to exchange for.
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
            {product && (
              <View style={styles.yourSwapCard}>
                <Text style={styles.yourSwapLabel}>
                  YOUR LISTING
                </Text>

                <Text style={styles.yourSwapTitle}>
                  {product.title}
                </Text>

                <Text style={styles.yourSwapDescription}>
                  {product.description}
                </Text>
              </View>
            )}

            {matches.length > 0 ? (
              matches.map((item) => (
                <View
                  key={item.id}
                  style={styles.matchCard}
                >
                  <Image
                    source={{ uri: item.images[0] }}
                    style={styles.matchImage}
                    resizeMode="cover"
                  />

                  <View style={styles.matchInfo}>
                    <Text style={styles.matchTitle}>
                      {item.title}
                    </Text>

                    <Text style={styles.matchSeller}>
                      By {item.seller}
                    </Text>

                    <Text
                      style={styles.matchDescription}
                      numberOfLines={2}
                    >
                      {item.description}
                    </Text>

                    <Pressable
                      style={styles.actionButton}
                      onPress={() => onProposeExchange(item)}
                    >
                      <Text style={styles.actionButtonText}>
                        Propose exchange
                      </Text>
                    </Pressable>
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>🔄</Text>

                <Text style={styles.emptyTitle}>
                  No exchange listings yet
                </Text>

                <Text style={styles.emptySubtitle}>
                  Your listing is published. Other students will be able
                  to find it here.
                </Text>
              </View>
            )}

            <Pressable
              style={styles.actionButton}
              onPress={onClose}
            >
              <Text style={styles.actionButtonText}>
                Not now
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
    justifyContent: "center",
    paddingHorizontal: 15,
    paddingVertical: 25,
  },
  sheet: {
    backgroundColor: "#F6F5F0",
    borderRadius: 22,
    maxHeight: "100%",
    overflow: "hidden",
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
    padding: 16,
    paddingBottom: 25,
  },
  yourSwapCard: {
    backgroundColor: "#E7EEF6",
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#C9D8E9",
  },
  yourSwapLabel: {
    color: "#003C7D",
    fontSize: 10,
    fontWeight: "800",
    marginBottom: 6,
  },
  yourSwapTitle: {
    color: "#17161A",
    fontSize: 16,
    fontWeight: "700",
  },
  yourSwapDescription: {
    color: "#625D57",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },
  matchCard: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E4E8EF",
    marginBottom: 12,
    minHeight: 125,
  },
  matchImage: {
    width: 105,
    minHeight: 125,
    backgroundColor: "#EAE7E0",
  },
  matchInfo: {
    flex: 1,
    padding: 10,
    justifyContent: "center",
  },
  matchTitle: {
    color: "#17161A",
    fontSize: 14,
    fontWeight: "700",
  },
  matchSeller: {
    color: "#003C7D",
    fontSize: 11,
    marginTop: 3,
  },
  matchDescription: {
    color: "#77716B",
    fontSize: 11,
    lineHeight: 15,
    marginTop: 5,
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
  actionButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
    fontFamily: "Onest_600SemiBold",
    textAlign: "center",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 35,
    paddingHorizontal: 15,
  },
  emptyEmoji: {
    fontSize: 35,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#17161A",
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 13,
    color: "#77716B",
    marginTop: 6,
    textAlign: "center",
    lineHeight: 19,
  },
});
