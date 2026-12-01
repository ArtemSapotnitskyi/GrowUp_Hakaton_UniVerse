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
      <Text
        style={[styles.rank, highlighted && styles.highlightedText]}
        numberOfLines={1}
      >
        {item.rank}
      </Text>

      <UserAvatar
        avatarUrl={item.avatarUrl}
        userName={item.userName}
        size={38}
        borderColor={highlighted ? "rgba(255,255,255,0.45)" : undefined}
        borderWidth={highlighted ? 1.5 : 0}
      />

      <View style={styles.nameWrap}>
        <Text
          style={[styles.name, highlighted && styles.highlightedText]}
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

      <View style={styles.coinsWrap}>
        <Text style={[styles.coins, highlighted && styles.highlightedText]}>
          {item.coins}
        </Text>
        <CoinBadgeIcon size={19} />
        {highlighted && onPress && (
          <View style={styles.editBadge}>
            <EditPencilIcon color="#FFFFFF" size={14} />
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
    paddingVertical: 10,
    paddingHorizontal: 14,
    gap: 12,
    shadowColor: "#17161A",
    shadowOpacity: 0.03,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  highlightedRow: {
    backgroundColor: "#8A1C33",
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 4,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  rank: {
    width: 30,
    fontFamily: "Onest_800ExtraBold",
    fontSize: 16,
    color: "#17161A",
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  nameWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  name: {
    flexShrink: 1,
    fontFamily: "Onest_700Bold",
    fontSize: 15,
    color: "#6B1B29",
  },
  youTag: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  youTagText: {
    fontFamily: "Onest_700Bold",
    fontSize: 11,
    color: "#FFFFFF",
  },
  coinsWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  coins: {
    fontFamily: "Onest_700Bold",
    fontSize: 15,
    color: "#6B1B29",
    fontVariant: ["tabular-nums"],
  },
  highlightedText: {
    color: "#FFFFFF",
  },
  editBadge: {
    marginLeft: 4,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "rgba(255, 255, 255, 0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
});
