import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";

export function EventCoinIcon({ size = 20 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 22 22" fill="none">
      <Circle cx={11} cy={11} r={9.5} fill="#D09312" />
      <Circle
        cx={11}
        cy={11}
        r={5.3}
        fill="#D09312"
        stroke="#FBF0D4"
        strokeWidth={2}
      />
    </Svg>
  );
}

export function ModalCloseIcon({ color = "#17161A" }: { color?: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6 6L18 18M18 6L6 18"
        stroke={color}
        strokeWidth={2.4}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function ClearInputIcon() {
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
      <Path
        d="M7 7L17 17M17 7L7 17"
        stroke="#5F5A55"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function AttendeeGlyph({ color }: { color: string }) {
  return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={8.2} r={4} fill={color} />
      <Path
        d="M4.5 20C4.5 16.4101 7.85786 13.5 12 13.5C16.1421 13.5 19.5 16.4101 19.5 20V20.5H4.5V20Z"
        fill={color}
      />
    </Svg>
  );
}

export function AttendeePreview({ count }: { count: number }) {
  const safeCount = Math.max(0, Math.floor(count));

  if (safeCount === 0) {
    return (
      <View style={styles.attendeeRow}>
        <View style={[styles.avatarTile, styles.avatarTileMuted]}>
          <AttendeeGlyph color="#9A9EA6" />
        </View>
        <Text style={styles.overflowText}>0</Text>
      </View>
    );
  }

  const visibleSlots = Math.min(safeCount, 3);
  const overflow = safeCount - visibleSlots;

  return (
    <View style={styles.attendeeRow}>
      {Array.from({ length: visibleSlots }).map((_, index) => {
        const isMutedThird = index === 2;
        return (
          <View
            key={index}
            style={[
              styles.avatarTile,
              isMutedThird ? styles.avatarTileMuted : styles.avatarTilePrimary,
            ]}
          >
            <AttendeeGlyph color={isMutedThird ? "#6B707B" : "#003C7D"} />
          </View>
        );
      })}
      {overflow > 0 && <Text style={styles.overflowText}>+{overflow}</Text>}
    </View>
  );
}

export function RewardPill({ coins }: { coins: number }) {
  return (
    <View style={styles.rewardPill}>
      <EventCoinIcon size={20} />
      <Text style={styles.rewardText}>+ {coins}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  attendeeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  avatarTile: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarTilePrimary: {
    backgroundColor: "#D6E6FA",
  },
  avatarTileMuted: {
    backgroundColor: "#E4E6EA",
  },
  overflowText: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 13,
    color: "#646973",
    marginLeft: 1,
    fontVariant: ["tabular-nums"],
  },
  rewardPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FBF0D4",
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 18,
    gap: 7,
  },
  rewardText: {
    fontFamily: "Onest_700Bold",
    fontSize: 15,
    color: "#6D4900",
    fontVariant: ["tabular-nums"],
  },
});
