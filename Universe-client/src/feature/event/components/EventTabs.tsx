import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  type LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { EVENT_TABS, type EventTabId } from "../types";

interface EventTabsProps {
  activeTab: EventTabId;
  onChange: (tab: EventTabId) => void;
}

export default function EventTabs({ activeTab, onChange }: EventTabsProps) {
  const [containerWidth, setContainerWidth] = useState(0);

  const activeIndex = Math.max(
    0,
    EVENT_TABS.findIndex((item) => item.id === activeTab),
  );
  const tabWidth =
    EVENT_TABS.length > 0 ? containerWidth / EVENT_TABS.length : 0;

  const indicatorX = useRef(new Animated.Value(0)).current;
  const hasMeasuredRef = useRef(false);
  const prevIndexRef = useRef(activeIndex);

  useEffect(() => {
    if (tabWidth <= 0) return;

    const targetX = activeIndex * tabWidth;

    if (!hasMeasuredRef.current || prevIndexRef.current === activeIndex) {
      indicatorX.setValue(targetX);
      hasMeasuredRef.current = true;
      prevIndexRef.current = activeIndex;
      return;
    }

    prevIndexRef.current = activeIndex;

    Animated.spring(indicatorX, {
      toValue: targetX,
      useNativeDriver: true,
      damping: 22,
      stiffness: 260,
      mass: 0.9,
    }).start();
  }, [activeIndex, indicatorX, tabWidth]);

  const handleLayout = (event: LayoutChangeEvent) => {
    const nextWidth = event.nativeEvent.layout.width;
    if (nextWidth > 0 && nextWidth !== containerWidth) {
      setContainerWidth(nextWidth);
    }
  };

  return (
    <View
      style={styles.container}
      accessibilityRole="tablist"
      onLayout={handleLayout}
    >
      {EVENT_TABS.map((item) => {
        const isActive = item.id === activeTab;
        return (
          <Pressable
            key={item.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            onPress={() => onChange(item.id)}
            style={({ pressed }) => [styles.tab, pressed && styles.tabPressed]}
          >
            <Text style={[styles.label, isActive && styles.labelActive]}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}

      {tabWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.indicator,
            {
              width: tabWidth,
              transform: [{ translateX: indicatorX }],
            },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
    flexDirection: "row",
    marginHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#E3E1DB",
  },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingTop: 6,
    paddingBottom: 12,
  },
  tabPressed: {
    opacity: 0.72,
  },
  label: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 15,
    color: "#6E727A",
  },
  labelActive: {
    fontFamily: "Onest_700Bold",
    color: "#003C7D",
  },
  indicator: {
    position: "absolute",
    left: 0,
    bottom: -1,
    height: 2.5,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
    backgroundColor: "#003C7D",
  },
});
