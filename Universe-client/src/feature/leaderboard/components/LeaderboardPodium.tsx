import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { LeaderboardEntry } from "../types/index";
import { CoinBadgeIcon, CrownIcon, UserAvatar } from "./LeaderboardShared";

interface LeaderboardPodiumProps {
  topThree: LeaderboardEntry[];
}

const MEDAL_STYLES = {
  1: {
    ring: "#F4C542",
    badgeBg: "#F4C542",
    badgeText: "#17161A",
    avatarSize: 78,
    pedestalHeight: 102,
    pedestalBg: "rgba(255, 255, 255, 0.14)",
    pedestalTopBorder: "#F4C542",
  },
  2: {
    ring: "#D8DCE2",
    badgeBg: "#E6E9EE",
    badgeText: "#17161A",
    avatarSize: 64,
    pedestalHeight: 82,
    pedestalBg: "rgba(255, 255, 255, 0.08)",
    pedestalTopBorder: "rgba(216, 220, 226, 0.55)",
  },
  3: {
    ring: "#E2A476",
    badgeBg: "#EAB38B",
    badgeText: "#17161A",
    avatarSize: 64,
    pedestalHeight: 70,
    pedestalBg: "rgba(255, 255, 255, 0.06)",
    pedestalTopBorder: "rgba(226, 164, 118, 0.55)",
  },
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
    <View style={styles.heroShadow}>
      <View style={styles.heroCard}>
        <View pointerEvents="none" style={styles.glowTopRight} />
        <View pointerEvents="none" style={styles.glowBottomLeft} />

        <View style={styles.topBar}>
          <View style={styles.liveBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.liveBadgeText}>TOP 3 LEADERS</Text>
          </View>
          <Text style={styles.seasonLabel}>Campus season</Text>
        </View>

        <View style={styles.podiumRow}>
          {ordered.map((slot, index) => {
            if (!slot) {
              return <View key={index} style={styles.column} />;
            }

            const { entry, place } = slot;
            const medal = MEDAL_STYLES[place];
            const isFirst = place === 1;

            return (
              <View key={entry.id} style={styles.column}>
                {isFirst && (
                  <View style={styles.crown}>
                    <CrownIcon />
                  </View>
                )}

                <View style={styles.avatarAnchor}>
                  <View
                    style={[
                      styles.avatarOuterRing,
                      { borderColor: medal.ring },
                    ]}
                  >
                    <UserAvatar
                      avatarUrl={entry.avatarUrl}
                      userName={entry.userName}
                      size={medal.avatarSize}
                    />
                  </View>

                  <View
                    style={[
                      styles.rankBadge,
                      { backgroundColor: medal.badgeBg },
                    ]}
                  >
                    <Text
                      style={[styles.rankBadgeText, { color: medal.badgeText }]}
                    >
                      {place}
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.pedestal,
                    {
                      minHeight: medal.pedestalHeight,
                      backgroundColor: medal.pedestalBg,
                      borderTopColor: medal.pedestalTopBorder,
                    },
                  ]}
                >
                  <Text
                    style={[styles.name, isFirst && styles.firstName]}
                    numberOfLines={1}
                  >
                    {entry.userName}
                  </Text>

                  <View
                    style={[
                      styles.scorePill,
                      isFirst ? styles.firstScorePill : styles.sideScorePill,
                    ]}
                  >
                    <CoinBadgeIcon size={15} />
                    <Text
                      style={[
                        styles.scoreText,
                        isFirst ? styles.firstScoreText : styles.sideScoreText,
                      ]}
                      numberOfLines={1}
                    >
                      {entry.coins}
                    </Text>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heroShadow: {
    marginHorizontal: 16,
    borderRadius: 28,
    shadowColor: "#5C1020",
    shadowOpacity: 0.22,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  heroCard: {
    backgroundColor: "#8A1C33",
    borderRadius: 28,
    paddingTop: 16,
    paddingHorizontal: 12,
    overflow: "hidden",
  },
  glowTopRight: {
    position: "absolute",
    top: -48,
    right: -32,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "rgba(255, 255, 255, 0.07)",
  },
  glowBottomLeft: {
    position: "absolute",
    bottom: -60,
    left: -30,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "rgba(0, 0, 0, 0.12)",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    marginBottom: 14,
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#F4C542",
  },
  liveBadgeText: {
    fontFamily: "Onest_700Bold",
    fontSize: 10.5,
    letterSpacing: 0.7,
    color: "#FFFFFF",
  },
  seasonLabel: {
    fontFamily: "Onest_500Medium",
    fontSize: 12.5,
    color: "rgba(255, 255, 255, 0.72)",
  },
  podiumRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
  },
  column: {
    flex: 1,
    alignItems: "center",
  },
  crown: {
    marginBottom: 5,
  },
  avatarAnchor: {
    position: "relative",
    alignItems: "center",
    marginBottom: 14,
  },
  avatarOuterRing: {
    padding: 2.5,
    borderRadius: 999,
    borderWidth: 2.5,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
  },
  rankBadge: {
    position: "absolute",
    bottom: -9,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2.5,
    borderColor: "#8A1C33",
    alignItems: "center",
    justifyContent: "center",
  },
  rankBadgeText: {
    fontFamily: "Onest_800ExtraBold",
    fontSize: 11.5,
    fontVariant: ["tabular-nums"],
  },
  pedestal: {
    width: "100%",
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderTopWidth: 2,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderLeftColor: "rgba(255, 255, 255, 0.09)",
    borderRightColor: "rgba(255, 255, 255, 0.09)",
    paddingTop: 12,
    paddingBottom: 14,
    paddingHorizontal: 6,
    alignItems: "center",
    gap: 7,
  },
  name: {
    fontFamily: "Onest_700Bold",
    fontSize: 13.5,
    color: "#FFFFFF",
    letterSpacing: -0.2,
  },
  firstName: {
    fontFamily: "Onest_800ExtraBold",
    fontSize: 14.5,
  },
  scorePill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    gap: 4,
  },
  firstScorePill: {
    backgroundColor: "#FBF0D4",
  },
  sideScorePill: {
    backgroundColor: "rgba(255, 255, 255, 0.14)",
  },
  scoreText: {
    fontFamily: "Onest_700Bold",
    fontSize: 12.5,
    fontVariant: ["tabular-nums"],
  },
  firstScoreText: {
    color: "#6D4900",
  },
  sideScoreText: {
    color: "#FFFFFF",
  },
});
