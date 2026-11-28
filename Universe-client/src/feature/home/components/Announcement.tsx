import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Href, useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import Svg, { Path } from "react-native-svg";

interface AnnouncementProps {
  title?: string;
  subtitle?: string;
  onPress?: () => void;
}

const MegaphoneIcon = () => (
  <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
    <Path
      d="M4.2 11.1L18.6 6.4C19.2 6.2 19.8 6.6 19.8 7.3V15.8C19.8 16.5 19.2 16.9 18.6 16.8L4.2 13.9C3.6 13.8 3.2 13.2 3.2 12.5C3.2 11.8 3.6 11.3 4.2 11.1Z"
      stroke="#A15C00"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M7.2 14.5C7.2 16.8 8.3 18.2 9.6 18.2C10.9 18.2 11.8 17 11.8 15.4"
      stroke="#A15C00"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export default function Announcement({
  //Zahardkodiw pominiat potom
  title = "Wi-Fi upgrade today from 14:00",
  subtitle = "Expect brief outages across campus",
  onPress,
}: AnnouncementProps) {
  const router = useRouter();

  const handlePress = () => {
    if (onPress) {
      onPress();
      return;
    }

    router.push("/announcements" as Href);
  };

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${subtitle}`}
      style={({ pressed }) => [styles.root, pressed && styles.pressed]}
    >
      <View style={styles.iconBox}>
        <MegaphoneIcon />
      </View>

      <View style={styles.textBlock}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {subtitle}
        </Text>
      </View>

      <Feather
        name="chevron-right"
        size={20}
        color="#5F5A55"
        style={styles.iconOpacity}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 14,
    gap: 14,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.985 }],
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: "#FCEFD9",
    alignItems: "center",
    justifyContent: "center",
  },
  textBlock: {
    flex: 1,
    gap: 1,
  },
  title: {
    fontFamily: "Onest_700Bold",
    fontSize: 15,
    lineHeight: 21,
    color: "#17161A",
  },
  subtitle: {
    fontFamily: "Onest_400Regular",
    fontSize: 13,
    lineHeight: 19,
    color: "#5F5A55",
  },
  iconOpacity: {
    opacity: 0.6,
  },
});
