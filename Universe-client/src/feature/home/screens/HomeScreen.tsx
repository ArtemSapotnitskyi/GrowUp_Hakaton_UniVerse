import { useCallback, useMemo, useState } from "react";
import {
  Keyboard,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import HeaderBar from "@/components/ui/HeaderBar/HeaderBar";
import { useNotification } from "@/components/ui/NotificationBanner/NotificationContext";
import ActiveLessonCard from "@/feature/schedule/components/ActiveLessonCard";
import { useLessonCheckIn } from "@/shared/hooks/useLessonCheckIn";
import { LessonItem } from "@/feature/schedule/types";
import {
  formatCurrentTime,
  getHomeFeaturedLesson,
} from "@/feature/schedule/utils/lessonHelpers";
import Announcement from "@/feature/home/components/Announcement";
import AiAssistantCard from "@/feature/home/components/AiAssistantCard";
import QuestCard from "@/feature/home/components/QuestCard";
import QrScannerModal from "@/feature/quest/components/QrScannerModal";
import { QuestItem } from "@/feature/quest/types";
import { announcementsService } from "@/services/announcements.service";
import { authService } from "@/services/auth.service";
import { leaderboardService } from "@/services/leaderboard.service";
import { getQuestErrorMessage, questsService } from "@/services/quests.service";
import { scheduleService } from "@/services/schedule.service";
import { userStorage } from "@/services/storage/userStorage";
import { useActiveScreenClock } from "@/shared/hooks/useActiveScreenClock";
import { ASSISTANT_SUGGESTIONS_SEED } from "../data/seed";
import { AnnouncementItem, QuestCardData, QuestCardProps } from "../types";

export default function HomeScreen() {
  const router = useRouter();
  const { showNotification } = useNotification();
  const { now, isScreenActive } = useActiveScreenClock(true);

  const [coins, setCoins] = useState(0);
  const [lessons, setLessons] = useState<LessonItem[]>([]);
  const [latestAnnouncement, setLatestAnnouncement] =
    useState<AnnouncementItem | null>(null);
  const [featuredQuest, setFeaturedQuest] = useState<QuestItem | null>(null);
  const [leaderboardPreview, setLeaderboardPreview] = useState<
    QuestCardProps["leaderboard"]
  >({
    title: "Campus leaderboard",
    leaderCoins: 0,
    isJoined: false,
  });
  const [isQuestBusy, setIsQuestBusy] = useState(false);
  const [isScannerVisible, setIsScannerVisible] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const patchLessonInState = useCallback(
    (lessonId: string, patch: Partial<LessonItem>) => {
      setLessons((prev) =>
        prev.map((item) =>
          item.id === lessonId ? { ...item, ...patch } : item,
        ),
      );
    },
    [],
  );

  const refreshLeaderboardPreview = useCallback(async () => {
    try {
      const preview = await leaderboardService.getPreview();
      setLeaderboardPreview({
        title: "Campus leaderboard",
        leaderCoins: preview.leaderCoins,
        isJoined: preview.hasJoined,
      });
    } catch {
      // Keep last known preview if offline
    }
  }, []);

  const handleCoinsUpdated = useCallback(
    (newBalance: number) => {
      setCoins(newBalance);
      void refreshLeaderboardPreview();
    },
    [refreshLeaderboardPreview],
  );

  const lessonCheckIn = useLessonCheckIn({
    onLessonPatched: patchLessonInState,
    onCoinsUpdated: handleCoinsUpdated,
  });

  const syncHomeData = useCallback(async (isActiveCheck?: () => boolean) => {
    const canUpdate = () => (isActiveCheck ? isActiveCheck() : true);

    const [cachedUser, cachedLessons] = await Promise.all([
      userStorage.getUser(),
      scheduleService.getCachedLessons(),
    ]);

    if (canUpdate()) {
      if (cachedUser) setCoins(cachedUser.coinsBalance);
      if (cachedLessons.length > 0) setLessons(cachedLessons);
    }

    const [profileRes, announcementRes, questRes, scheduleRes, leaderboardRes] =
      await Promise.allSettled([
        authService.getMe(),
        announcementsService.getLatest(),
        questsService.getFeatured(),
        scheduleService.getLessons(),
        leaderboardService.getPreview(),
      ]);

    if (!canUpdate()) return;

    if (profileRes.status === "fulfilled") {
      setCoins(profileRes.value.coinsBalance);
    }

    if (announcementRes.status === "fulfilled") {
      setLatestAnnouncement(
        announcementRes.value
          ? {
              id: announcementRes.value.id,
              title: announcementRes.value.title,
              subtitle: announcementRes.value.subtitle,
            }
          : null,
      );
    }

    if (questRes.status === "fulfilled") {
      setFeaturedQuest(questRes.value);
    }

    if (scheduleRes.status === "fulfilled") {
      setLessons(scheduleRes.value);
    }

    if (leaderboardRes.status === "fulfilled") {
      setLeaderboardPreview({
        title: "Campus leaderboard",
        leaderCoins: leaderboardRes.value.leaderCoins,
        isJoined: leaderboardRes.value.hasJoined,
      });
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      syncHomeData(() => active);
      return () => {
        active = false;
      };
    }, [syncHomeData]),
  );

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await syncHomeData();
    } finally {
      setIsRefreshing(false);
    }
  };

  const featuredLesson = useMemo(
    () => getHomeFeaturedLesson(lessons, now),
    [lessons, now],
  );

  const activeQuestCard = useMemo<QuestCardData | null>(() => {
    if (!featuredQuest) return null;

    const completedSteps = featuredQuest.steps.filter(
      (s) => s.completed,
    ).length;

    return {
      id: featuredQuest.id,
      title: featuredQuest.title,
      description: featuredQuest.description,
      completedSteps,
      totalSteps: featuredQuest.steps.length,
      rewardCoins: featuredQuest.rewardCoins,
      actionLabel: featuredQuest.actionLabel,
      claimed: featuredQuest.claimed,
    };
  }, [featuredQuest]);

  const handleRoute = (lesson: LessonItem) => {
    router.navigate({
      pathname: "/(main)/map",
      params: { location: lesson.location },
    });
  };

  const handleLeaderboardPress = () => {
    router.navigate("/(main)/leaderboard");
  };

  const handleQuestPress = () => {
    router.navigate("/(main)/quest");
  };

  // Opens assistant chat with the user's message already submitted
  const handleSubmitAssistant = (prompt: string) => {
    Keyboard.dismiss();
    router.push({
      pathname: "/assistant",
      params: { prompt },
    });
  };

  // Opens empty assistant chat ready for typing (preserves optional draft text)
  const handleOpenAssistant = (draft?: string) => {
    Keyboard.dismiss();
    router.push({
      pathname: "/assistant",
      params: draft ? { draft, autoFocus: "1" } : { autoFocus: "1" },
    });
  };

  const handleQuestAction = async () => {
    if (!featuredQuest || featuredQuest.claimed || isQuestBusy) return;

    const allDone = featuredQuest.steps.every((s) => s.completed);
    if (allDone) {
      setIsQuestBusy(true);
      try {
        const res = await questsService.claimReward(featuredQuest.id);
        setCoins(res.newCoinsBalance);
        setFeaturedQuest(res.quest);
        void refreshLeaderboardPreview();
        showNotification({
          title: "Reward claimed!",
          message: `+${featuredQuest.rewardCoins} coins added to your balance.`,
          variant: "success",
        });
      } catch (err) {
        showNotification({
          title: "Could not claim reward",
          message: getQuestErrorMessage(err),
          variant: "error",
        });
      } finally {
        setIsQuestBusy(false);
      }
      return;
    }

    if (featuredQuest.actionType === "qr") {
      setIsScannerVisible(true);
      return;
    }

    setIsQuestBusy(true);
    try {
      const nextStep = featuredQuest.steps.find((s) => !s.completed);
      const updated = await questsService.completeStep(
        featuredQuest.id,
        nextStep ? { stepId: nextStep.id } : undefined,
      );
      setFeaturedQuest(updated);
      const completedCount = updated.steps.filter((s) => s.completed).length;
      const isCompleted = completedCount >= updated.steps.length;
      showNotification({
        title: isCompleted ? "Quest ready to claim!" : "Quest updated",
        message: isCompleted
          ? `Tap Claim to collect +${updated.rewardCoins} coins.`
          : `Step completed (${completedCount} of ${updated.steps.length}).`,
        variant: "success",
      });
    } catch (err) {
      showNotification({
        title: "Could not update quest",
        message: getQuestErrorMessage(err),
        variant: "error",
      });
    } finally {
      setIsQuestBusy(false);
    }
  };

  const handleScanSuccess = async (questId: string, code: string) => {
    setIsScannerVisible(false);
    if (isQuestBusy) return;

    setIsQuestBusy(true);
    try {
      const nextStep = featuredQuest?.steps.find((s) => !s.completed);
      const updated = await questsService.completeStep(
        questId,
        code
          ? { qrCode: code }
          : nextStep
            ? { stepId: nextStep.id }
            : undefined,
      );
      setFeaturedQuest(updated);
      const completedCount = updated.steps.filter((s) => s.completed).length;
      const isCompleted = completedCount >= updated.steps.length;
      showNotification({
        title: "QR code verified",
        message: isCompleted
          ? `All steps done! Tap Claim to get +${updated.rewardCoins} coins.`
          : `Progress updated (${completedCount} of ${updated.steps.length}).`,
        variant: "success",
      });
    } catch (err) {
      showNotification({
        title: "Could not verify QR",
        message: getQuestErrorMessage(err),
        variant: "error",
      });
    } finally {
      setIsQuestBusy(false);
    }
  };

  return (
    <View style={style.root}>
      <HeaderBar title="Today" coins={coins} />

      <ScrollView
        contentContainerStyle={style.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor="#003C7D"
          />
        }
      >
        {featuredLesson && (
          <ActiveLessonCard
            key={featuredLesson.lesson.id}
            lesson={featuredLesson.lesson}
            status={featuredLesson.status}
            progress={featuredLesson.runtime.progress}
            minutesLeft={featuredLesson.runtime.minutesLeft}
            minutesUntilStart={featuredLesson.runtime.minutesUntilStart}
            remainingMs={featuredLesson.runtime.remainingMs}
            currentTime={formatCurrentTime(now)}
            isActiveScreen={isScreenActive}
            isCheckingIn={
              lessonCheckIn.checkingInLessonId === featuredLesson.lesson.id
            }
            onCheckInPress={lessonCheckIn.handleCheckIn}
            onRoutePress={handleRoute}
          />
        )}
        {latestAnnouncement && (
          <Announcement announcement={latestAnnouncement} />
        )}
        <AiAssistantCard
          suggestions={ASSISTANT_SUGGESTIONS_SEED}
          onSubmit={handleSubmitAssistant}
          onOpen={handleOpenAssistant}
        />
        {activeQuestCard && (
          <QuestCard
            quest={activeQuestCard}
            leaderboard={leaderboardPreview}
            onActionPress={handleQuestAction}
            onQuestPress={handleQuestPress}
            onLeaderboardPress={handleLeaderboardPress}
          />
        )}
      </ScrollView>

      <QrScannerModal
        visible={isScannerVisible}
        quest={featuredQuest}
        onScanSuccess={handleScanSuccess}
        onClose={() => setIsScannerVisible(false)}
      />

      <QrScannerModal
        visible={Boolean(lessonCheckIn.scannerQuest)}
        quest={lessonCheckIn.scannerQuest}
        onScanSuccess={lessonCheckIn.handleQrScanSuccess}
        onClose={lessonCheckIn.closeScanner}
      />
    </View>
  );
}

const style = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#F4F2EE",
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 10,
  },
});
