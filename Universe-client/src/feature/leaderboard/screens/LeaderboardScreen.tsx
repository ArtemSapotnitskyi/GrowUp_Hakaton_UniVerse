import React, { useCallback, useState } from "react";
import { View, Text, ScrollView, Pressable, StyleSheet } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import SeasonTimer from "../components/SeasonTimer";
import LeaderboardPodium from "../components/LeaderboardPodium";
import LeaderboardRow from "../components/LeaderboardRow";
import LeaderboardProfileModal from "../components/LeaderboardProfileModal";
import { BackIcon, EditPencilIcon } from "../components/LeaderboardShared";
import {
  MOCK_CURRENT_USER_STATS,
  MOCK_LEADERBOARD,
  SEASON_END_DATE,
} from "../data/seed";
import { LeaderboardEntry, PublicLeaderboardProfile } from "../types/index";

export default function LeaderboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [publicProfile, setPublicProfile] =
    useState<PublicLeaderboardProfile | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (!publicProfile) {
        setIsModalVisible(true);
      }
    }, [publicProfile]),
  );

  const handleProfileSubmit = (profile: PublicLeaderboardProfile) => {
    setPublicProfile(profile);
    setIsModalVisible(false);
  };

  const handleModalCancel = () => {
    setIsModalVisible(false);
    if (!publicProfile) {
      router.back();
    }
  };

  const topThree = MOCK_LEADERBOARD.slice(0, 3);
  const restOfList = MOCK_LEADERBOARD.slice(3);

  const currentUserEntry: LeaderboardEntry | null = publicProfile
    ? {
        id: MOCK_CURRENT_USER_STATS.id,
        rank: MOCK_CURRENT_USER_STATS.rank,
        coins: MOCK_CURRENT_USER_STATS.coins,
        userName: publicProfile.userName,
        avatarUrl: publicProfile.avatarUrl,
        isCurrentUser: true,
      }
    : null;

  return (
    <View style={styles.root}>
      <View
        style={[styles.header, { paddingTop: Math.max(insets.top, 16) + 6 }]}
      >
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
        >
          <BackIcon />
        </Pressable>

        <Text style={styles.title}>Leaderboard</Text>

        {publicProfile ? (
          <Pressable
            onPress={() => setIsModalVisible(true)}
            accessibilityRole="button"
            accessibilityLabel="Edit public profile"
            style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
          >
            <EditPencilIcon color="#17161A" size={18} />
          </Pressable>
        ) : (
          <View style={styles.headerSpacer} />
        )}
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.timerWrap}>
          <SeasonTimer endDate={SEASON_END_DATE} />
        </View>

        <LeaderboardPodium topThree={topThree} />

        <View style={styles.listSheet}>
          {restOfList.map((entry) => (
            <LeaderboardRow key={entry.id} item={entry} />
          ))}
        </View>
      </ScrollView>

      {currentUserEntry && (
        <View style={styles.pinnedFooter}>
          <LeaderboardRow
            item={currentUserEntry}
            highlighted
            onPress={() => setIsModalVisible(true)}
          />
        </View>
      )}

      <LeaderboardProfileModal
        visible={isModalVisible}
        mode={publicProfile ? "edit" : "create"}
        initialProfile={publicProfile}
        onSubmit={handleProfileSubmit}
        onCancel={handleModalCancel}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#F6F5F0",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#EFECE6",
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.96 }],
  },
  title: {
    fontFamily: "Onest_800ExtraBold",
    fontSize: 26,
    letterSpacing: -0.5,
    color: "#17161A",
  },
  headerSpacer: {
    width: 40,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  timerWrap: {
    marginTop: 2,
    marginBottom: 10,
  },
  listSheet: {
    flex: 1,
    backgroundColor: "#ECE9E2",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 24,
    gap: 10,
  },
  pinnedFooter: {
    backgroundColor: "#F6F5F0",
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderTopColor: "#E8E5DF",
  },
});
