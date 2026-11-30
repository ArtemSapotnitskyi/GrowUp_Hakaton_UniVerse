import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { ProfileMenuItem } from "../types/index";
import { ChevronRightIcon, ProfileMenuIcon } from "./ProfileIcons";

interface ProfileMenuRowProps {
  item: ProfileMenuItem;
  onPress: (id: ProfileMenuItem["id"]) => void;
}

export default function ProfileMenuRow({ item, onPress }: ProfileMenuRowProps) {
  const isDanger = item.variant === "danger";
  const iconColor = isDanger ? "#C62828" : "#17161A";
  const chevronColor = isDanger ? "#D67A7A" : "#6E6963";

  return (
    <Pressable
      onPress={() => onPress(item.id)}
      accessibilityRole="button"
      accessibilityLabel={item.label}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={[styles.iconBox, isDanger && styles.dangerIconBox]}>
        <ProfileMenuIcon name={item.icon} color={iconColor} />
      </View>

      <Text style={[styles.label, isDanger && styles.dangerLabel]}>
        {item.label}
      </Text>

      <ChevronRightIcon color={chevronColor} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E8E5DF",
    gap: 14,
  },
  pressed: {
    opacity: 0.65,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#ECE9E3",
    alignItems: "center",
    justifyContent: "center",
  },
  dangerIconBox: {
    backgroundColor: "#F9E7E7",
  },
  label: {
    flex: 1,
    fontFamily: "Onest_400Regular",
    fontSize: 16,
    color: "#17161A",
  },
  dangerLabel: {
    color: "#C62828",
  },
});
