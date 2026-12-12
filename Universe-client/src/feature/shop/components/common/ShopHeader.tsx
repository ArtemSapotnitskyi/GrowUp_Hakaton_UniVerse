
import { Pressable, StyleSheet, Text, View } from "react-native";

type ShopHeaderProps = {
  onAddListing: () => void;
};

export default function ShopHeader({
  onAddListing,
}: ShopHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.textContainer}>
        <Text style={styles.title}>Marketplace</Text>
        <Text style={styles.subtitle}>
          Buy, sell and share with students
        </Text>
      </View>

      <Pressable
        style={styles.actionButton}
        onPress={onAddListing}
      >
        <Text style={styles.actionButtonText}>
          + Add listing
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 22,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    color: "#17161A",
    fontSize: 25,
    fontWeight: "800",
  },
  subtitle: {
    color: "#77716B",
    fontSize: 12,
    marginTop: 5,
  },
  actionButton: {
    backgroundColor: "#003C7D",
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 10,
  },
  actionButtonText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
  },
});
