import React, { memo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Box, Compass, Minus, Plus } from "lucide-react-native";

interface MapControlsProps {
  is3D: boolean;
  onToggle3D: () => void;
  onResetCamera: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
}

function MapControls({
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
        accessibilityRole="button"
        accessibilityLabel="Toggle 3D view"
        accessibilityState={{ selected: is3D }}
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
          accessibilityRole="button"
          accessibilityLabel="Recenter campus"
        >
          <Compass size={19} color="#003C7D" />
        </TouchableOpacity>
        <View style={styles.divider} />
        <TouchableOpacity
          style={styles.pillButton}
          activeOpacity={0.8}
          onPress={onZoomIn}
          accessibilityRole="button"
          accessibilityLabel="Zoom in"
        >
          <Plus size={19} color="#17161A" />
        </TouchableOpacity>
        <View style={styles.divider} />
        <TouchableOpacity
          style={styles.pillButton}
          activeOpacity={0.8}
          onPress={onZoomOut}
          accessibilityRole="button"
          accessibilityLabel="Zoom out"
        >
          <Minus size={19} color="#17161A" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default memo(MapControls);

const styles = StyleSheet.create({
  container: {
    gap: 10,
    alignItems: "center",
  },
  singleButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "rgba(255, 255, 255, 0.96)",
    borderWidth: 1,
    borderColor: "#E5E1D8",
    alignItems: "center",
    justifyContent: "center",
    gap: 1,
    shadowColor: "#17161A",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  buttonActive: {
    backgroundColor: "#003C7D",
    borderColor: "#003C7D",
  },
  modeText: {
    fontFamily: "Onest_800ExtraBold",
    fontSize: 10,
    color: "#17161A",
  },
  modeTextActive: {
    color: "#FFFFFF",
  },
  pillGroup: {
    width: 46,
    borderRadius: 23,
    backgroundColor: "rgba(255, 255, 255, 0.96)",
    borderWidth: 1,
    borderColor: "#E5E1D8",
    overflow: "hidden",
    shadowColor: "#17161A",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  pillButton: {
    width: 44,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: "#E5E1D8",
    marginHorizontal: 8,
  },
});
