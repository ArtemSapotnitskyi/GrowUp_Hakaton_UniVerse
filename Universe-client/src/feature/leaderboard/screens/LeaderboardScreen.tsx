import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNotification } from "@/components/ui/NotificationBanner/NotificationContext";
import {
  getLeaderboardErrorMessage,
  LeaderboardData,
  LeaderboardEntryDto,
  leaderboardService,
} from "@/services/leaderboard.service";
import SeasonTimer from "../components/SeasonTimer";
import LeaderboardPodium from "../components/LeaderboardPodium";
import LeaderboardRow from "../components/LeaderboardRow";
import LeaderboardProfileModal, {
  LeaderboardModalError,
} from "../components/LeaderboardProfileModal";
import { BackIcon } from "../components/LeaderboardShared";
import { LeaderboardEntry, PublicLeaderboardProfile } from "../types/index";

function mapEntry(dto: LeaderboardEntryDto): LeaderboardEntry {
  return {
    id: dto.userId,
    rank: dto.rank,
    userName: dto.userName,
    coins: dto.coins.toLocaleString("en-US"),
    avatarUrl: dto.avatarUrl,
    isCurrentUser: dto.isCurrentUser,
  };
}

export default function LeaderboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { showNotification } = useNotification();
  const hasLoadedRef = useRef(false);
  const isSubmittingRef = useRef(false);

  const [leaderboard, setLeaderboard] = useState<LeaderboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState<LeaderboardModalError | null>(
    null,
  );

  const loadLeaderboard = useCallback(
    async (options?: {
      showSpinner?: boolean;
      openJoinModalIfNeeded?: boolean;
      isActive?: () => boolean;
    }) => {
      const canUpdate = () => (options?.isActive ? options.isActive() : true);

      if (options?.showSpinner) setIsLoading(true);

      try {
        const data = await leaderboardService.getLeaderboard();
        if (!canUpdate()) return;

        setLeaderboard(data);
        hasLoadedRef.current = true;

        if (options?.openJoinModalIfNeeded && !data.hasJoined) {
          setIsModalVisible(true);
        }
      } catch (err) {
        if (!canUpdate()) return;
        showNotification({
          title: "Could not load leaderboard",
          message: getLeaderboardErrorMessage(err),
          variant: "error",
        });
      } finally {
        if (!canUpdate()) return;
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [showNotification],
  );

  useFocusEffect(
    useCallback(() => {
      let active = true;
      void loadLeaderboard({
        showSpinner: !hasLoadedRef.current,
        openJoinModalIfNeeded: true,
        isActive: () => active,
      });

      return () => {
        active = false;
      };
    }, [loadLeaderboard]),
  );

  const handleRefresh = () => {
    setIsRefreshing(true);
    void loadLeaderboard();
  };

  const handleProfileSubmit = async (profile: PublicLeaderboardProfile) => {
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setModalError(null);

    const isEdit = Boolean(leaderboard?.hasJoined);

    try {
      if (isEdit) {
        await leaderboardService.updateProfile(profile);
      } else {
        await leaderboardService.join(profile);
      }

      setIsModalVisible(false);
      await loadLeaderboard();

      showNotification({
        title: isEdit ? "Profile updated" : "Joined leaderboard!",
        message: isEdit
          ? "Your public nickname and avatar have been saved."
          : "You are now competing in this season's rankings.",
        variant: "success",
      });
    } catch (err) {
      // Render error inside modal so it appears above the native Modal window
      setModalError({
        id: Date.now(),
        title: isEdit
          ? "Could not update profile"
          : "Could not join leaderboard",
        message: getLeaderboardErrorMessage(err),
      });
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleModalCancel = () => {
    setModalError(null);
    setIsModalVisible(false);
    if (!leaderboard?.hasJoined) {
      router.back();
    }
  };

  const publicProfile = useMemo<PublicLeaderboardProfile | null>(() => {
    if (!leaderboard?.currentUserProfile) return null;
    return {
      userName: leaderboard.currentUserProfile.userName,
      avatarUrl: leaderboard.currentUserProfile.avatarUrl,
    };
  }, [leaderboard]);

  const topThree = useMemo(
    () => (leaderboard?.topThree ?? []).map(mapEntry),
    [leaderboard],
  );

  const restOfList = useMemo(
    () => (leaderboard?.entries ?? []).slice(3).map(mapEntry),
    [leaderboard],
  );

  const currentUserEntry = useMemo(
    () =>
      leaderboard?.currentUserEntry
        ? mapEntry(leaderboard.currentUserEntry)
        : null,
    [leaderboard],
  );

  const totalParticipants = leaderboard?.totalParticipants ?? 0;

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

        <View style={styles.headerSpacer} />
      </View>

      {isLoading && !leaderboard ? (
        <View style={styles.loaderWrap}>
          <ActivityIndicator size="small" color="#003C7D" />
        </View>
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor="#003C7D"
            />
          }
        >
          {leaderboard?.seasonEndsAt && (
            <View style={styles.timerWrap}>
              <SeasonTimer endDate={leaderboard.seasonEndsAt} />
            </View>
          )}

          {topThree.length > 0 && (
            <View style={styles.podiumWrap}>
              <LeaderboardPodium topThree={topThree} />
            </View>
          )}

          {restOfList.length > 0 && (
            <View style={styles.listSection}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>All rankings</Text>
                <View style={styles.countPill}>
                  <Text style={styles.countPillText}>
                    {totalParticipants}{" "}
                    {totalParticipants === 1 ? "student" : "students"}
                  </Text>
                </View>
              </View>

              <View style={styles.listStack}>
                {restOfList.map((entry) => (
                  <LeaderboardRow key={entry.id} item={entry} />
                ))}
              </View>
            </View>
          )}
        </ScrollView>
      )}

      {currentUserEntry && (
        <View
          style={[
            styles.pinnedFooter,
            { paddingBottom: Math.max(insets.bottom, 12) + 4 },
          ]}
        >
          <LeaderboardRow
            item={currentUserEntry}
            highlighted
            onPress={() => {
              setModalError(null);
              setIsModalVisible(true);
            }}
          />
        </View>
      )}

      <LeaderboardProfileModal
        visible={isModalVisible}
        mode={leaderboard?.hasJoined ? "edit" : "create"}
        initialProfile={publicProfile}
        isSubmitting={isSubmitting}
        error={modalError}
        onDismissError={() => setModalError(null)}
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
    paddingHorizontal: 16,
    paddingBottom: 12,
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
    opacity: 0.72,
    transform: [{ scale: 0.96 }],
  },
  title: {
    fontFamily: "Onest_800ExtraBold",
    fontSize: 24,
    letterSpacing: -0.5,
    color: "#17161A",
  },
  headerSpacer: {
    width: 40,
  },
  loaderWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 24,
  },
  timerWrap: {
    marginTop: 2,
    marginBottom: 12,
  },
  podiumWrap: {
    marginBottom: 20,
  },
  listSection: {
    paddingHorizontal: 16,
    gap: 10,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    marginBottom: 2,
  },
  sectionTitle: {
    fontFamily: "Onest_700Bold",
    fontSize: 16,
    color: "#17161A",
    letterSpacing: -0.2,
  },
  countPill: {
    backgroundColor: "#EBF3FC",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  countPillText: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 12,
    color: "#003C7D",
    fontVariant: ["tabular-nums"],
  },
  listStack: {
    gap: 9,
  },
  pinnedFooter: {
    backgroundColor: "#F6F5F0",
    paddingHorizontal: 16,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#EAE6DE",
  },
});
