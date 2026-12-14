import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { QuestCardProps } from "../types";
import { Href, useRouter } from "expo-router";

const BookIcon = () => (
  <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 6.5C10.4 5.3 8.1 4.8 5 5C4.45 5 4 5.45 4 6V17.5C4 18.05 4.45 18.5 5 18.5C8.1 18.3 10.4 18.8 12 20M12 6.5C13.6 5.3 15.9 4.8 19 5C19.55 5 20 5.45 20 6V17.5C20 18.05 19.55 18.5 19 18.5C15.9 18.3 13.6 18.8 12 20M12 6.5V20"
      stroke="#003C7D"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const CoinIcon = () => (
  <Svg width={16} height={16} viewBox="0 0 22 22" fill="none">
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

const QrIcon = () => (
  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
    <Rect
      x={3.5}
      y={3.5}
      width={6.5}
      height={6.5}
      rx={1.5}
      stroke="#17161A"
      strokeWidth={2}
    />
    <Rect
      x={14}
      y={3.5}
      width={6.5}
      height={6.5}
      rx={1.5}
      stroke="#17161A"
      strokeWidth={2}
    />
    <Rect
      x={3.5}
      y={14}
      width={6.5}
      height={6.5}
      rx={1.5}
      stroke="#17161A"
      strokeWidth={2}
    />
    <Rect x={14} y={14} width={2.8} height={2.8} rx={0.6} fill="#17161A" />
    <Rect x={18} y={14} width={2.8} height={2.8} rx={0.6} fill="#17161A" />
    <Rect x={14} y={18} width={2.8} height={2.8} rx={0.6} fill="#17161A" />
    <Rect x={18} y={18} width={2.8} height={2.8} rx={0.6} fill="#17161A" />
  </Svg>
);

const CheckIcon = () => (
  <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
    <Path
      d="M5 12.5L9.5 17L19 7.5"
      stroke="#1E6B3A"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const MEDALS = [
  { rank: "1", backgroundColor: "#F0BE45" },
  { rank: "2", backgroundColor: "#D5D8DE" },
  { rank: "3", backgroundColor: "#DF9B62" },
] as const;

export default function QuestCard({
  quest,
  leaderboard,
  onActionPress,
  onQuestPress,
  onLeaderboardPress,
}: QuestCardProps) {
  const router = useRouter();

  const safeTotal = Math.max(1, quest.totalSteps);
  const safeCompleted = Math.min(Math.max(0, quest.completedSteps), safeTotal);
  const isClaimed = Boolean(quest.claimed);
  const isReadyToClaim = safeCompleted >= safeTotal && !isClaimed;

  const progressText = isClaimed
    ? `${safeTotal} of ${safeTotal} completed`
    : isReadyToClaim
      ? "Ready to claim"
      : (quest.progressLabel ?? `${safeCompleted} of ${safeTotal} found`);

  const formattedLeaderCoins = leaderboard.leaderCoins.toLocaleString("en-US");

  const handleQuestPress = () => {
    if (onQuestPress) {
      onQuestPress();
      return;
    }

    router.navigate("/(main)/quest" as Href);
  };

  const handleLeaderboardPress = () => {
    if (onLeaderboardPress) {
      onLeaderboardPress();
      return;
    }

    router.navigate("/(main)/leaderboard" as Href);
  };

  return (
    <View style={styles.card}>
      {/* Entire Quest Area is tappable */}
      <Pressable
        onPress={handleQuestPress}
        accessibilityRole="button"
        accessibilityLabel={`Open quest ${quest.title}`}
        style={({ pressed }) => [pressed && styles.sectionPressed]}
      >
        {/* Quest Header */}
        <View style={styles.headerRow}>
          <View style={styles.iconBox}>
            <BookIcon />
          </View>

          <View style={styles.headerText}>
            <Text style={styles.questTitle} numberOfLines={1}>
              {quest.title}
            </Text>
            <Text style={styles.questSubtitle} numberOfLines={1}>
              {quest.description}
            </Text>
          </View>

          <View style={styles.rewardPill}>
            <CoinIcon />
            <Text style={styles.rewardText}>+{quest.rewardCoins}</Text>
          </View>
        </View>

        {/* Segmented Progress Bar */}
        <View style={styles.progressRow}>
          {Array.from({ length: safeTotal }).map((_, index) => {
            const isFilled = index < safeCompleted;
            return (
              <View
                key={index}
                style={[
                  styles.progressSegment,
                  isFilled && styles.progressSegmentFilled,
                  isClaimed && styles.progressSegmentClaimed,
                ]}
              />
            );
          })}
        </View>

        {/* Quest Action Row */}
        <View style={styles.actionRow}>
          <Text style={styles.progressLabel}>{progressText}</Text>

          {isClaimed ? (
            <View style={styles.claimedPill}>
              <CheckIcon />
              <Text style={styles.claimedText}>Claimed</Text>
            </View>
          ) : isReadyToClaim ? (
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                onActionPress(quest.id);
              }}
              accessibilityRole="button"
              accessibilityLabel={`Claim ${quest.rewardCoins} coins`}
              style={({ pressed }) => [
                styles.claimBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.claimBtnText}>
                Claim +{quest.rewardCoins}
              </Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                onActionPress(quest.id);
              }}
              accessibilityRole="button"
              accessibilityLabel={quest.actionLabel}
              style={({ pressed }) => [
                styles.scanBtn,
                pressed && styles.pressed,
              ]}
            >
              <QrIcon />
              <Text style={styles.scanBtnText}>{quest.actionLabel}</Text>
            </Pressable>
          )}
        </View>
      </Pressable>

      <View style={styles.divider} />

      {/* Campus Leaderboard Row */}
      <Pressable
        onPress={handleLeaderboardPress}
        accessibilityRole="button"
        accessibilityLabel={
          leaderboard.isJoined ? "View leaderboard" : "Join leaderboard"
        }
        style={({ pressed }) => [
          styles.leaderboardRow,
          pressed && styles.sectionPressed,
        ]}
      >
        <View style={styles.medalsGroup}>
          {MEDALS.map((medal, index) => (
            <View
              key={medal.rank}
              style={[
                styles.medalCircle,
                { backgroundColor: medal.backgroundColor },
                index > 0 && styles.medalOverlap,
              ]}
            >
              <Text style={styles.medalText}>{medal.rank}</Text>
            </View>
          ))}
        </View>

        <View style={styles.leaderboardText}>
          <Text style={styles.leaderboardTitle} numberOfLines={1}>
            {leaderboard.title ?? "Campus leaderboard"}
          </Text>
          <Text style={styles.leaderboardSubtitle} numberOfLines={1}>
            Leader: {formattedLeaderCoins} coins
          </Text>
        </View>

        <View style={styles.joinBtn}>
          <Text style={styles.joinBtnText}>
            {leaderboard.isJoined ? "View" : "Join"}
          </Text>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 18,
  },
  sectionPressed: {
    opacity: 0.86,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#D0E5FB",
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  questTitle: {
    fontFamily: "Onest_700Bold",
    fontSize: 17,
    lineHeight: 22,
    color: "#17161A",
  },
  questSubtitle: {
    fontFamily: "Onest_400Regular",
    fontSize: 14,
    lineHeight: 19,
    color: "#5F5A55",
  },
  rewardPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FBF0D4",
    paddingHorizontal: 10,
    height: 30,
    borderRadius: 15,
    gap: 5,
  },
  rewardText: {
    fontFamily: "Onest_700Bold",
    fontSize: 14,
    color: "#6D4900",
  },
  progressRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 16,
  },
  progressSegment: {
    flex: 1,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#ECE9E2",
  },
  progressSegmentFilled: {
    backgroundColor: "#003C7D",
  },
  progressSegmentClaimed: {
    backgroundColor: "#1E6B3A",
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 16,
  },
  progressLabel: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 15,
    color: "#17161A",
  },
  scanBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EFECE6",
    height: 44,
    paddingHorizontal: 18,
    borderRadius: 15,
    gap: 8,
  },
  scanBtnText: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 15,
    color: "#17161A",
  },
  claimBtn: {
    backgroundColor: "#8A1C33",
    height: 44,
    paddingHorizontal: 20,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  claimBtnText: {
    fontFamily: "Onest_700Bold",
    fontSize: 15,
    color: "#FFFFFF",
  },
  claimedPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#E8F5EC",
    height: 38,
    paddingHorizontal: 14,
    borderRadius: 999,
  },
  claimedText: {
    fontFamily: "Onest_700Bold",
    fontSize: 14,
    color: "#1E6B3A",
  },
  divider: {
    height: 1,
    backgroundColor: "#EAE7E0",
    marginVertical: 16,
  },
  leaderboardRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  medalsGroup: {
    flexDirection: "row",
    alignItems: "center",
  },
  medalCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  medalOverlap: {
    marginLeft: -8,
  },
  medalText: {
    fontFamily: "Onest_700Bold",
    fontSize: 13,
    color: "#17161A",
  },
  leaderboardText: {
    flex: 1,
    gap: 2,
  },
  leaderboardTitle: {
    fontFamily: "Onest_700Bold",
    fontSize: 16,
    lineHeight: 20,
    color: "#17161A",
  },
  leaderboardSubtitle: {
    fontFamily: "Onest_400Regular",
    fontSize: 13,
    lineHeight: 18,
    color: "#5F5A55",
  },
  joinBtn: {
    backgroundColor: "#D0E5FB",
    height: 44,
    paddingHorizontal: 22,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  joinBtnText: {
    fontFamily: "Onest_700Bold",
    fontSize: 15,
    color: "#003C7D",
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.97 }],
  },
});
