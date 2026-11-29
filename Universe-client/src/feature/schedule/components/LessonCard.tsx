import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import Svg, { Path } from "react-native-svg";
import { LessonCardProps } from "../types";

const RouteIcon = () => (
  <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
    <Path
      d="M21 3L14.5 21L10.5 13.5L3 9.5L21 3Z"
      stroke="#FFFFFF"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export default function LessonCard({
  lesson,
  status,
  onRoutePress,
}: LessonCardProps) {
  const isPast = status === "past";

  return (
    <View style={[styles.card, isPast && styles.cardPast]}>
      <View
        style={[styles.accentBar, { backgroundColor: lesson.accentColor }]}
      />

      <View style={styles.infoBlock}>
        <Text style={styles.timeText}>
          {lesson.startTime}-{lesson.endTime}
        </Text>
        <Text style={styles.title} numberOfLines={1}>
          {lesson.title}
        </Text>
        <Text style={styles.detailsText} numberOfLines={1}>
          {lesson.lecturer} · {lesson.location}
        </Text>
      </View>

      <Pressable
        onPress={() => onRoutePress(lesson)}
        accessibilityRole="button"
        accessibilityLabel={`Route to ${lesson.location}`}
        style={({ pressed }) => [
          styles.routeBtn,
          { backgroundColor: lesson.accentColor },
          pressed && styles.pressed,
        ]}
      >
        <RouteIcon />
        <Text style={styles.routeBtnText}>Route</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 14,
    gap: 12,
  },
  cardPast: {
    opacity: 0.62,
  },
  accentBar: {
    width: 5,
    alignSelf: "stretch",
    borderRadius: 3,
    marginVertical: 2,
  },
  infoBlock: {
    flex: 1,
    gap: 2,
  },
  timeText: {
    fontFamily: "Onest_400Regular",
    fontSize: 13,
    lineHeight: 18,
    color: "#5F5A55",
  },
  title: {
    fontFamily: "Onest_700Bold",
    fontSize: 16,
    lineHeight: 21,
    color: "#17161A",
  },
  detailsText: {
    fontFamily: "Onest_400Regular",
    fontSize: 13,
    lineHeight: 18,
    color: "#5F5A55",
  },
  routeBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 42,
    paddingHorizontal: 14,
    borderRadius: 14,
    gap: 6,
  },
  routeBtnText: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 14,
    color: "#FFFFFF",
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.96 }],
  },
});
