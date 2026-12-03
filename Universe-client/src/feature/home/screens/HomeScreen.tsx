import { useMemo, useState } from "react";
import { View, ScrollView, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import HeaderBar from "@/components/ui/HeaderBar/HeaderBar";
import ActiveLessonCard from "@/feature/schedule/components/ActiveLessonCard";
import Announcement from "@/feature/home/components/Announcement";
import AiAssistantCard from "@/feature/home/components/AiAssistantCard";
import QuestCard from "@/feature/home/components/QuestCard";
import QrScannerModal from "@/feature/quest/components/QrScannerModal";
import { QuestItem } from "@/feature/quest/types";
import { SCHEDULE_SEED } from "@/feature/schedule/data/seed";
import { LessonItem } from "@/feature/schedule/types";
import {
  formatCurrentTime,
  organizeDaySchedule,
  toDateKey,
} from "@/feature/schedule/utils/lessonHelpers";
import { useActiveScreenClock } from "@/shared/hooks/useActiveScreenClock";
import {
  ACTIVE_QUEST_SEED,
  ANNOUNCEMENTS_SEED,
  ASSISTANT_SUGGESTIONS_SEED,
  LEADERBOARD_PREVIEW_SEED,
} from "../data/seed";
import { QuestCardData } from "../types";

export default function HomeScreen() {
  const router = useRouter();
  const { now, isScreenActive } = useActiveScreenClock(true);
  const latestAnnouncement = ANNOUNCEMENTS_SEED[0];

  const [coins, setCoins] = useState(233);
  const [activeQuest, setActiveQuest] =
    useState<QuestCardData>(ACTIVE_QUEST_SEED);
  const [isScannerVisible, setIsScannerVisible] = useState(false);

  const featuredLesson = useMemo(() => {
    const todayKey = toDateKey(now);
    const todayLessons = SCHEDULE_SEED.filter((item) => item.date === todayKey);
    return organizeDaySchedule(todayLessons, now, true).featured;
  }, [now]);

  const scannerQuest = useMemo<QuestItem>(() => {
    const total = Math.max(1, activeQuest.totalSteps);
    const completed = Math.min(Math.max(0, activeQuest.completedSteps), total);

    return {
      id: activeQuest.id,
      title: activeQuest.title,
      description: activeQuest.description,
      category: "library",
      actionType: "qr",
      actionLabel: activeQuest.actionLabel,
      rewardCoins: activeQuest.rewardCoins,
      deadlineLabel: "Active quest",
      locationLabel: "Main Library",
      claimed: activeQuest.claimed,
      steps: Array.from({ length: total }, (_, index) => ({
        id: `${activeQuest.id}-step-${index + 1}`,
        label: `Marked book #${index + 1}`,
        locationHint: activeQuest.description,
        completed: index < completed,
      })),
    };
  }, [activeQuest]);

  const handleCheckIn = (lesson: LessonItem) => {
    console.log("Check in:", lesson.id);
  };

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

  const handleOpenAssistant = (prompt: string) => {
    router.push({
      pathname: "/assistant",
      params: { prompt },
    });
  };

  const handleQuestAction = () => {
    if (activeQuest.claimed) return;

    if (activeQuest.completedSteps >= activeQuest.totalSteps) {
      setCoins((prev) => prev + activeQuest.rewardCoins);
      setActiveQuest((prev) => ({ ...prev, claimed: true }));
      return;
    }

    setIsScannerVisible(true);
  };

  const handleScanSuccess = () => {
    setActiveQuest((prev) => {
      const nextCompleted = Math.min(prev.totalSteps, prev.completedSteps + 1);
      return {
        ...prev,
        completedSteps: nextCompleted,
        progressLabel: undefined,
      };
    });
    setIsScannerVisible(false);
  };

  return (
    <View style={style.root}>
      <HeaderBar title="Today" coins={coins} />

      <ScrollView
        contentContainerStyle={style.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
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
            onCheckInPress={handleCheckIn}
            onRoutePress={handleRoute}
          />
        )}
        {latestAnnouncement && (
          <Announcement announcement={latestAnnouncement} />
        )}
        <AiAssistantCard
          suggestions={ASSISTANT_SUGGESTIONS_SEED}
          onSubmit={handleOpenAssistant}
        />
        <QuestCard
          quest={activeQuest}
          leaderboard={LEADERBOARD_PREVIEW_SEED}
          onActionPress={handleQuestAction}
          onQuestPress={handleQuestPress}
          onLeaderboardPress={handleLeaderboardPress}
        />
      </ScrollView>

      <QrScannerModal
        visible={isScannerVisible}
        quest={scannerQuest}
        onScanSuccess={handleScanSuccess}
        onClose={() => setIsScannerVisible(false)}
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
