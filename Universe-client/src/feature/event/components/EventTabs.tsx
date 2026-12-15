import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { EVENT_TABS, type EventTabId } from "../types";

interface EventTabsProps {
  activeTab: EventTabId;
  onChange: (tab: EventTabId) => void;
}

export default function EventTabs({ activeTab, onChange }: EventTabsProps) {
  return (
    <View style={styles.container} accessibilityRole="tablist">
      {EVENT_TABS.map((item) => {
        const isActive = item.id === activeTab;
        return (
          <Pressable
            key={item.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            onPress={() => onChange(item.id)}
            style={({ pressed }) => [
              styles.tab,
              isActive && styles.tabActive,
              pressed && styles.tabPressed,
            ]}
          >
            <Text style={[styles.label, isActive && styles.labelActive]}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    marginHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#E3E1DB",
  },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingTop: 6,
    paddingBottom: 11,
    borderBottomWidth: 2.5,
    borderBottomColor: "transparent",
    marginBottom: -1,
  },
  tabActive: {
    borderBottomColor: "#003C7D",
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
});
