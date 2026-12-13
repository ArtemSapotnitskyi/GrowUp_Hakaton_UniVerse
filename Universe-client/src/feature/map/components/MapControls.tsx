import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Box, Compass, Minus, Plus } from "lucide-react-native";

interface MapControlsProps {
  is3D: boolean;
  onToggle3D: () => void;
  onResetCamera: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
}

export default function MapControls({
  is3D,
  onToggle3D,
  onResetCamera,
  onZoomIn,
  onZoomOut,
}: MapControlsProps) {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.singleButton, is3D && styles.buttonActive]}
        activeOpacity={0.85}
        onPress={onToggle3D}
        accessibilityLabel="Toggle 3D view"
      >
        <Box size={14} color={is3D ? "#FFFFFF" : "#003C7D"} />
        <Text style={[styles.modeText, is3D && styles.modeTextActive]}>
          {is3D ? "3D" : "2D"}
        </Text>
      </TouchableOpacity>

      <View style={styles.pillGroup}>
        <TouchableOpacity
          style={styles.pillButton}
          activeOpacity={0.8}
          onPress={onResetCamera}
          accessibilityLabel="Recenter campus"
        >
          <Compass size={19} color="#003C7D" />
        </TouchableOpacity>
        <View style={styles.divider} />
        <TouchableOpacity
          style={styles.pillButton}
          activeOpacity={0.8}
          onPress={onZoomIn}
          accessibilityLabel="Zoom in"
        >
          <Plus size={19} color="#1E293B" />
        </TouchableOpacity>
        <View style={styles.divider} />
        <TouchableOpacity
          style={styles.pillButton}
          activeOpacity={0.8}
          onPress={onZoomOut}
          accessibilityLabel="Zoom out"
        >
          <Minus size={19} color="#1E293B" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
    alignItems: "center",
  },
  singleButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    alignItems: "center",
    justifyContent: "center",
    gap: 1,
    shadowColor: "#0F172A",
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },
  buttonActive: {
    backgroundColor: "#003C7D",
  },
  modeText: {
    fontFamily: "Georama_800ExtraBold",
    fontSize: 10,
    color: "#1E293B",
  },
  modeTextActive: {
    color: "#FFFFFF",
  },
  pillGroup: {
    width: 46,
    borderRadius: 23,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    overflow: "hidden",
    shadowColor: "#0F172A",
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },
  pillButton: {
    width: 46,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: "#E2E8F0",
    marginHorizontal: 8,
  },
});
