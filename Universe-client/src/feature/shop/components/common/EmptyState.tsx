
import { StyleSheet, Text, View } from "react-native";

type EmptyStateProps = {
  title?: string;
  message?: string;
};

export default function EmptyState({
  title = "No products found",
  message = "Try changing your search or filters.",
}: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>🔍</Text>

      <Text style={styles.title}>
        {title}
      </Text>

      <Text style={styles.message}>
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 45,
    paddingHorizontal: 20,
  },
  icon: {
    fontSize: 35,
    marginBottom: 12,
  },
  title: {
    color: "#17161A",
    fontSize: 16,
    fontWeight: "800",
    textAlign: "center",
  },
  message: {
    color: "#77716B",
    fontSize: 12,
    textAlign: "center",
    marginTop: 7,
    lineHeight: 18,
  },
});
