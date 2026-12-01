import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { LeaderboardEntry } from "../types/index";
import { CoinBadgeIcon, CrownIcon, UserAvatar } from "./LeaderboardShared";

interface LeaderboardPodiumProps {
  topThree: LeaderboardEntry[];
}

const MEDAL_STYLES = {
  1: { ring: "#E5A91A", badgeBg: "#F4C542", text: "#17161A", size: 96 },
  2: { ring: "#C4C9D0", badgeBg: "#D8DCE2", text: "#17161A", size: 80 },
  3: { ring: "#D48A5A", badgeBg: "#DF9C6E", text: "#17161A", size: 80 },
} as const;

export default function LeaderboardPodium({
  topThree,
}: LeaderboardPodiumProps) {
  const first = topThree[0];
  const second = topThree[1];
  const third = topThree[2];

  const ordered = [
    second ? { entry: second, place: 2 as const } : null,
    first ? { entry: first, place: 1 as const } : null,
    third ? { entry: third, place: 3 as const } : null,
  ];

  return (
    <View style={styles.container}>
      {ordered.map((slot, index) => {
        if (!slot) {
          return <View key={index} style={styles.column} />;
        }

        const { entry, place } = slot;
        const medal = MEDAL_STYLES[place];
        const isFirst = place === 1;

        return (
          <View
            key={entry.id}
            style={[styles.column, !isFirst && styles.sideColumn]}
          >
            {isFirst && (
              <View style={styles.crown}>
                <CrownIcon />
              </View>
            )}

            <View style={styles.avatarAnchor}>
              <UserAvatar
                avatarUrl={entry.avatarUrl}
                userName={entry.userName}
                size={medal.size}
                borderColor={medal.ring}
                borderWidth={3.5}
              />
              <View
                style={[styles.rankBadge, { backgroundColor: medal.badgeBg }]}
              >
                <Text style={[styles.rankBadgeText, { color: medal.text }]}>
                  {place}
                </Text>
              </View>
            </View>

            <Text style={styles.name} numberOfLines={1}>
              {entry.userName}
            </Text>

            <View style={styles.scorePill}>
              <Text style={styles.scoreText}>{entry.coins}</Text>
              <CoinBadgeIcon size={17} />
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 22,
  },
  column: {
    flex: 1,
    alignItems: "center",
  },
  sideColumn: {
    marginTop: 26,
  },
  crown: {
    marginBottom: 6,
  },
  avatarAnchor: {
    position: "relative",
    alignItems: "center",
    marginBottom: 14,
  },
  rankBadge: {
    position: "absolute",
    bottom: -10,
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2.5,
    borderColor: "#F6F5F0",
    alignItems: "center",
    justifyContent: "center",
  },
  rankBadgeText: {
    fontFamily: "Onest_800ExtraBold",
    fontSize: 13,
  },
  name: {
    fontFamily: "Onest_700Bold",
    fontSize: 15,
    color: "#6B1B29",
    marginBottom: 4,
  },
  scorePill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FBF0D4",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    gap: 5,
  },
  scoreText: {
    fontFamily: "Onest_700Bold",
    fontSize: 13,
    color: "#6D4900",
    fontVariant: ["tabular-nums"],
  },
});
