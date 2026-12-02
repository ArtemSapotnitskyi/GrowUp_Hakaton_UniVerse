import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { LeaderboardEntry } from "../types/index";
import { CoinBadgeIcon, EditPencilIcon, UserAvatar } from "./LeaderboardShared";

interface LeaderboardRowProps {
  item: LeaderboardEntry;
  highlighted?: boolean;
  onPress?: () => void;
}

export default function LeaderboardRow({
  item,
  highlighted = false,
  onPress,
}: LeaderboardRowProps) {
  const content = (
    <>
      {highlighted && (
        <View pointerEvents="none" style={styles.highlightGlowClip}>
          <View style={styles.highlightGlow} />
        </View>
      )}

      <View
        style={[styles.rankPill, highlighted && styles.rankPillHighlighted]}
      >
        <Text
          style={[styles.rank, highlighted && styles.rankHighlighted]}
          numberOfLines={1}
        >
          {item.rank}
        </Text>
      </View>

      <UserAvatar
        avatarUrl={item.avatarUrl}
        userName={item.userName}
        size={40}
        borderColor={highlighted ? "rgba(255, 255, 255, 0.42)" : "#F0EDE6"}
        borderWidth={1.5}
      />

      <View style={styles.nameWrap}>
        <Text
          style={[styles.name, highlighted && styles.nameHighlighted]}
          numberOfLines={1}
        >
          {item.userName}
        </Text>
        {highlighted && (
          <View style={styles.youTag}>
            <Text style={styles.youTagText}>You</Text>
          </View>
        )}
      </View>

      <View style={styles.rightGroup}>
        <View
          style={[styles.coinsPill, highlighted && styles.coinsPillHighlighted]}
        >
          <CoinBadgeIcon size={16} />
          <Text
            style={[styles.coins, highlighted && styles.coinsHighlighted]}
            numberOfLines={1}
          >
            {item.coins}
          </Text>
        </View>

        {highlighted && onPress && (
          <View style={styles.editBadge}>
            <EditPencilIcon color="#FFFFFF" size={13} />
          </View>
        )}
      </View>
    </>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel="Edit leaderboard profile"
        style={({ pressed }) => [
          styles.row,
          highlighted && styles.highlightedRow,
          pressed && styles.pressed,
        ]}
      >
        {content}
      </Pressable>
    );
  }

  return (
    <View style={[styles.row, highlighted && styles.highlightedRow]}>
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#ECE8E1",
    paddingVertical: 11,
    paddingHorizontal: 12,
    gap: 11,
    shadowColor: "#17161A",
    shadowOpacity: 0.025,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  highlightedRow: {
    backgroundColor: "#8A1C33",
    borderColor: "#8A1C33",
    borderRadius: 22,
    paddingVertical: 12,
    shadowColor: "#5C1020",
    shadowOpacity: 0.24,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 5,
  },
  highlightGlowClip: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: 22,
    overflow: "hidden",
  },
  highlightGlow: {
    position: "absolute",
    top: -36,
    right: -20,
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.985 }],
  },
  rankPill: {
    minWidth: 32,
    height: 32,
    paddingHorizontal: 6,
    borderRadius: 11,
    backgroundColor: "#F6F5F0",
    alignItems: "center",
    justifyContent: "center",
  },
  rankPillHighlighted: {
    backgroundColor: "rgba(255, 255, 255, 0.16)",
  },
  rank: {
    fontFamily: "Onest_700Bold",
    fontSize: 13.5,
    color: "#5F5A55",
    fontVariant: ["tabular-nums"],
  },
  rankHighlighted: {
    color: "#FFFFFF",
  },
  nameWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  name: {
    flexShrink: 1,
    fontFamily: "Onest_700Bold",
    fontSize: 15,
    color: "#17161A",
    letterSpacing: -0.2,
  },
  nameHighlighted: {
    color: "#FFFFFF",
  },
  youTag: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 8,
  },
  youTagText: {
    fontFamily: "Onest_700Bold",
    fontSize: 11,
    color: "#8A1C33",
  },
  rightGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  coinsPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FBF0D4",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    gap: 5,
  },
  coinsPillHighlighted: {
    backgroundColor: "rgba(255, 255, 255, 0.15)",
  },
  coins: {
    fontFamily: "Onest_700Bold",
    fontSize: 13.5,
    color: "#6D4900",
    fontVariant: ["tabular-nums"],
  },
  coinsHighlighted: {
    color: "#FFFFFF",
  },
  editBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(255, 255, 255, 0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
});
