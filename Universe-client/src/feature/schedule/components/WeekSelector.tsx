import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  LayoutChangeEvent,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { WeekSelectorProps } from "../types";
import {
  formatWeekRange,
  getWeekDays,
  getWeekdayIndex,
  getWeekPrefix,
} from "../utils/weekHelpers";

const ACTIVE_PILL_COLOR = "#003C7D";
const PILL_HEIGHT = 38;

export default function WeekSelector({
  selectedDate,
  onSelectDate,
  onPrevWeek,
  onNextWeek,
}: WeekSelectorProps) {
  const [rowWidth, setRowWidth] = useState(0);

  const weekDays = useMemo(() => getWeekDays(selectedDate), [selectedDate]);
  const activeIndex = getWeekdayIndex(selectedDate);
  const weekPrefix = useMemo(() => getWeekPrefix(selectedDate), [selectedDate]);
  const weekRange = useMemo(
    () => formatWeekRange(selectedDate),
    [selectedDate],
  );

  const translateX = useRef(new Animated.Value(0)).current;
  const isInitialized = useRef(false);
  const prevIndex = useRef(activeIndex);

  const dayWidth = rowWidth > 0 ? rowWidth / weekDays.length : 0;

  useEffect(() => {
    if (dayWidth === 0) return;

    const targetX = activeIndex * dayWidth;

    if (!isInitialized.current) {
      translateX.setValue(targetX);
      isInitialized.current = true;
      prevIndex.current = activeIndex;
      return;
    }

    if (prevIndex.current === activeIndex) {
      translateX.setValue(targetX);
      return;
    }

    prevIndex.current = activeIndex;

    Animated.spring(translateX, {
      toValue: targetX,
      stiffness: 260,
      damping: 24,
      mass: 0.85,
      useNativeDriver: true,
    }).start();
  }, [activeIndex, dayWidth, translateX]);

  const handleRowLayout = (event: LayoutChangeEvent) => {
    setRowWidth(event.nativeEvent.layout.width);
  };

  return (
    <View style={styles.root}>
      {/* Week Navigation Header */}
      <View style={styles.weekHeader}>
        <Pressable
          onPress={onPrevWeek}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Previous week"
          style={({ pressed }) => [styles.arrowBtn, pressed && styles.pressed]}
        >
          <Feather name="chevron-left" size={22} color="#6E737D" />
        </Pressable>

        <Text style={styles.weekTitle} numberOfLines={1}>
          <Text style={styles.weekPrefix}>{weekPrefix} </Text>
          <Text style={styles.weekRange}>{weekRange}</Text>
        </Text>

        <Pressable
          onPress={onNextWeek}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Next week"
          style={({ pressed }) => [styles.arrowBtn, pressed && styles.pressed]}
        >
          <Feather name="chevron-right" size={22} color="#6E737D" />
        </Pressable>
      </View>

      {/* Day Pills Container */}
      <View style={styles.pillContainer}>
        <View style={styles.daysRow} onLayout={handleRowLayout}>
          {dayWidth > 0 && (
            <Animated.View
              pointerEvents="none"
              style={[
                styles.activePill,
                {
                  width: dayWidth,
                  transform: [{ translateX }],
                },
              ]}
            />
          )}

          {weekDays.map((day, index) => {
            const isActive = index === activeIndex;

            return (
              <Pressable
                key={day.key}
                onPress={() => onSelectDate(day.date)}
                accessibilityRole="button"
                accessibilityState={{ selected: isActive }}
                accessibilityLabel={day.label}
                style={styles.dayBtn}
              >
                <Text
                  style={[styles.dayText, isActive && styles.dayTextActive]}
                >
                  {day.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: 14,
  },
  weekHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 2,
  },
  arrowBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  weekTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 16,
  },
  weekPrefix: {
    fontFamily: "Onest_400Regular",
    color: "#6E737D",
  },
  weekRange: {
    fontFamily: "Onest_700Bold",
    color: "#17161A",
  },
  pillContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 999,
    paddingVertical: 3,
    paddingHorizontal: 5,
    borderWidth: 1,
    borderColor: "#ECEAE4",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  daysRow: {
    flexDirection: "row",
    alignItems: "center",
    position: "relative",
    height: PILL_HEIGHT,
  },
  activePill: {
    position: "absolute",
    top: 0,
    left: 0,
    height: PILL_HEIGHT,
    borderRadius: PILL_HEIGHT / 2,
    backgroundColor: ACTIVE_PILL_COLOR,
  },
  dayBtn: {
    flex: 1,
    height: PILL_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
  },
  dayText: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 14,
    color: "#6E737D",
  },
  dayTextActive: {
    fontFamily: "Onest_700Bold",
    color: "#FFFFFF",
  },
  pressed: {
    opacity: 0.65,
    transform: [{ scale: 0.94 }],
  },
});
