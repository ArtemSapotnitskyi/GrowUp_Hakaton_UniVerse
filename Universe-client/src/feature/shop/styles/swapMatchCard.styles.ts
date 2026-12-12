
import { StyleSheet } from "react-native";

export const swapMatchCardStyles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  imageContainer: {
    width: 76,
    height: 76,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#F3F4F6",
    marginRight: 12,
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
    flex: 1,
  },

  title: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 5,
  },

  description: {
    fontSize: 12,
    color: "#6B7280",
  },

  category: {
    fontSize: 11,
    color: "#9CA3AF",
    marginTop: 5,
  },

  selectedBorder: {
    borderColor: "#2563EB",
    borderWidth: 2,
  },

  selectedIndicator: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#2563EB",
    justifyContent: "center",
    alignItems: "center",
  },
});
