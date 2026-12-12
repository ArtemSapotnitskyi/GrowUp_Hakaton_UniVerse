
import { StyleSheet } from "react-native";

export const productCardStyles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  imageContainer: {
    width: "100%",
    height: 150,
    backgroundColor: "#F3F4F6",
  },

  image: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },

  imagePlaceholder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  content: {
    padding: 12,
  },

  title: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 6,
  },

  description: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 10,
  },

  price: {
    fontSize: 15,
    fontWeight: "700",
    color: "#2563EB",
  },

  category: {
    fontSize: 11,
    color: "#6B7280",
    marginTop: 6,
  },

  badge: {
    position: "absolute",
    top: 10,
    left: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: "#2563EB",
  },

  badgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
