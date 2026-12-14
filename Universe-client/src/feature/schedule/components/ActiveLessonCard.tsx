import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  Easing,
  LayoutChangeEvent,
} from "react-native";
import Svg, { Path, Rect } from "react-native-svg";
import { ActiveLessonCardProps } from "../types";
import { formatUpcomingLessonStatus, toDateKey } from "../utils/lessonHelpers";

interface IconProps {
  color: string;
}

const QrIcon = ({ color }: IconProps) => (
  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
    <Rect
      x={3.5}
      y={3.5}
      width={6.5}
      height={6.5}
      rx={1.5}
      stroke={color}
      strokeWidth={2}
    />
    <Rect
      x={14}
      y={3.5}
      width={6.5}
      height={6.5}
      rx={1.5}
      stroke={color}
      strokeWidth={2}
    />
    <Rect
      x={3.5}
      y={14}
      width={6.5}
      height={6.5}
      rx={1.5}
      stroke={color}
      strokeWidth={2}
    />
    <Rect x={14} y={14} width={2.8} height={2.8} rx={0.6} fill={color} />
    <Rect x={18} y={14} width={2.8} height={2.8} rx={0.6} fill={color} />
    <Rect x={14} y={18} width={2.8} height={2.8} rx={0.6} fill={color} />
    <Rect x={18} y={18} width={2.8} height={2.8} rx={0.6} fill={color} />
  </Svg>
);

const CheckIcon = ({ color }: IconProps) => (
  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
    <Path
      d="M5 12.5L9.5 17L19 7.5"
      stroke={color}
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const RouteIcon = ({ color }: IconProps) => (
  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
    <Path
      d="M21 3L14.5 21L10.5 13.5L3 9.5L21 3Z"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export default function ActiveLessonCard({
  lesson,
  status,
  progress,
  minutesLeft,
  minutesUntilStart,
  remainingMs,
  currentTime,
  isActiveScreen,
  isCheckingIn = false,
  onCheckInPress,
  onRoutePress,
}: ActiveLessonCardProps) {
  const [trackWidth, setTrackWidth] = useState(0);

  const progressTranslateX = useRef(new Animated.Value(0)).current;
  const dotOpacity = useRef(new Animated.Value(1)).current;
  const dotScale = useRef(new Animated.Value(1)).current;

  const isNow = status === "now";
  const isCheckedIn = Boolean(lesson.checkedIn);
  const isFutureDay = lesson.date > toDateKey(new Date());

  useEffect(() => {
    if (trackWidth === 0) return;

    if (!isNow) {
      progressTranslateX.setValue(-trackWidth);
      return;
    }

    const clampedProgress = Math.min(1, Math.max(0, progress));
    const currentOffset = -trackWidth * (1 - clampedProgress);
    progressTranslateX.setValue(currentOffset);

    if (!isActiveScreen || remainingMs <= 0) return;

    const animation = Animated.timing(progressTranslateX, {
      toValue: 0,
      duration: remainingMs,
      easing: Easing.linear,
      useNativeDriver: true,
    });

    animation.start();

    return () => {
      animation.stop();
    };
  }, [
    trackWidth,
    isNow,
    progress,
    remainingMs,
    isActiveScreen,
    progressTranslateX,
  ]);

  useEffect(() => {
    if (!isNow || !isActiveScreen) {
      dotOpacity.setValue(1);
      dotScale.setValue(1);
      return;
    }

    const pulse = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(dotOpacity, {
            toValue: 0.35,
            duration: 900,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(dotScale, {
            toValue: 0.8,
            duration: 900,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(dotOpacity, {
            toValue: 1,
            duration: 900,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(dotScale, {
            toValue: 1,
            duration: 900,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      ]),
    );

    pulse.start();

    return () => {
      pulse.stop();
    };
  }, [isNow, isActiveScreen, dotOpacity, dotScale]);

  const handleTrackLayout = (event: LayoutChangeEvent) => {
    setTrackWidth(event.nativeEvent.layout.width);
  };

  const statusText = isNow
    ? `${minutesLeft} min left`
    : formatUpcomingLessonStatus(lesson.date, minutesUntilStart);

  const badgeText = isNow ? "NOW" : isFutureDay ? "NEXT CLASS" : "UPCOMING";

  const checkInLabel = isCheckedIn
    ? "Checked in"
    : isCheckingIn
      ? "Verifying..."
      : lesson.geoVerified
        ? "Scan QR"
        : "Check in";

  return (
    <View style={[styles.card, { backgroundColor: lesson.accentColor }]}>
      <View style={styles.topRow}>
        <View style={styles.nowPill}>
          {isNow && (
            <Animated.View
              style={[
                styles.nowDot,
                { opacity: dotOpacity, transform: [{ scale: dotScale }] },
              ]}
            />
          )}
          <Text style={styles.nowText}>{badgeText}</Text>
        </View>

        <Text style={styles.timeLeftText}>{statusText}</Text>
      </View>

      <Text style={styles.title} numberOfLines={2}>
        {lesson.title}
      </Text>
      <Text style={styles.subtitle} numberOfLines={1}>
        {lesson.type} · {lesson.location}
      </Text>

      <View style={styles.progressSection}>
        <View style={styles.progressTrack} onLayout={handleTrackLayout}>
          {trackWidth > 0 && (
            <Animated.View
              style={[
                styles.progressFill,
                {
                  width: trackWidth,
                  transform: [{ translateX: progressTranslateX }],
                },
              ]}
            />
          )}
        </View>

        <View style={styles.timeRow}>
          <Text style={styles.timeLabel}>
            {isNow ? currentTime : lesson.startTime}
          </Text>
          <Text style={styles.timeLabel}>{lesson.endTime}</Text>
        </View>
      </View>

      <View style={styles.actionsRow}>
        <Pressable
          onPress={() => onCheckInPress(lesson)}
          disabled={isCheckedIn || isCheckingIn}
          accessibilityRole="button"
          accessibilityLabel={`Check in to ${lesson.title}`}
          style={({ pressed }) => [
            styles.actionBtn,
            styles.checkInBtn,
            (pressed || isCheckingIn) && styles.pressed,
          ]}
        >
          {isCheckedIn ? (
            <CheckIcon color={lesson.accentColor} />
          ) : (
            <QrIcon color={lesson.accentColor} />
          )}
          <Text style={[styles.checkInText, { color: lesson.accentColor }]}>
            {checkInLabel}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => onRoutePress(lesson)}
          accessibilityRole="button"
          accessibilityLabel={`Route to ${lesson.location}`}
          style={({ pressed }) => [
            styles.actionBtn,
            styles.routeBtn,
            pressed && styles.pressed,
          ]}
        >
          <RouteIcon color="#FFFFFF" />
          <Text style={styles.routeText}>Route</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    padding: 20,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  nowPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.16)",
    paddingHorizontal: 12,
    height: 30,
    borderRadius: 15,
    gap: 7,
  },
  nowDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: "#FFFFFF",
  },
  nowText: {
    fontFamily: "Onest_700Bold",
    fontSize: 12,
    letterSpacing: 0.6,
    color: "#FFFFFF",
  },
  timeLeftText: {
    fontFamily: "Onest_400Regular",
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.9)",
    fontVariant: ["tabular-nums"],
  },
  title: {
    fontFamily: "Onest_700Bold",
    fontSize: 24,
    lineHeight: 30,
    color: "#FFFFFF",
    letterSpacing: -0.3,
  },
  subtitle: {
    fontFamily: "Onest_400Regular",
    fontSize: 15,
    lineHeight: 20,
    color: "rgba(255, 255, 255, 0.85)",
    marginTop: 6,
  },
  progressSection: {
    marginTop: 18,
    gap: 8,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255, 255, 255, 0.28)",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
    backgroundColor: "#FFFFFF",
  },
  timeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  timeLabel: {
    fontFamily: "Onest_400Regular",
    fontSize: 13,
    color: "rgba(255, 255, 255, 0.9)",
    fontVariant: ["tabular-nums"],
  },
  actionsRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 18,
  },
  actionBtn: {
    flex: 1,
    height: 48,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  checkInBtn: {
    backgroundColor: "#FFFFFF",
  },
  checkInText: {
    fontFamily: "Onest_700Bold",
    fontSize: 15,
  },
  routeBtn: {
    backgroundColor: "rgba(255, 255, 255, 0.18)",
  },
  routeText: {
    fontFamily: "Onest_700Bold",
    fontSize: 15,
    color: "#FFFFFF",
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.97 }],
  },
});
