import { useMemo } from "react";
import { View, ScrollView, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import HeaderBar from "@/components/ui/HeaderBar/HeaderBar";
import ActiveLessonCard from "@/feature/schedule/components/ActiveLessonCard";
import Announcement from "@/feature/home/components/Announcement";
import AiAssistantCard from "@/feature/home/components/AiAssistantCard";
import QuestCard from "@/feature/home/components/QuestCard";
import { SCHEDULE_SEED } from "@/feature/schedule/data/seed";
import { LessonItem, LessonRuntimeInfo } from "@/feature/schedule/types";
import {
  formatCurrentTime,
  getLessonRuntimeInfo,
  sortLessonsByTime,
  toDateKey,
} from "@/feature/schedule/utils/lessonHelpers";
import { useActiveScreenClock } from "@/shared/hooks/useActiveScreenClock";
import {
  ACTIVE_QUEST_SEED,
  ANNOUNCEMENTS_SEED,
  ASSISTANT_SUGGESTIONS_SEED,
  LEADERBOARD_PREVIEW_SEED,
} from "../data/seed";

interface ActiveLessonEntry {
  lesson: LessonItem;
  runtime: LessonRuntimeInfo;
}

export default function HomeScreen() {
  const router = useRouter();
  const { now, isScreenActive } = useActiveScreenClock(true);
  const latestAnnouncement = ANNOUNCEMENTS_SEED[0];

  const activeLesson = useMemo<ActiveLessonEntry | null>(() => {
    const todayKey = toDateKey(now);
    const todayLessons = sortLessonsByTime(
      SCHEDULE_SEED.filter((item) => item.date === todayKey),
    );

    for (const lesson of todayLessons) {
      const runtime = getLessonRuntimeInfo(lesson, now);
      if (runtime.status === "now") {
        return { lesson, runtime };
      }
    }

    return null;
  }, [now]);

  const handleCheckIn = (lesson: LessonItem) => {
    console.log("Check in:", lesson.id);
  };

  const handleRoute = (lesson: LessonItem) => {
    router.navigate({
      pathname: "/(main)/map",
      params: { location: lesson.location },
    });
  };

  const handleOpenAssistant = (prompt: string) => {
    router.push({
      pathname: "/assistant",
      params: { prompt },
    });
  };

  const handleScanQuest = (questId: string) => {
    console.log("Scan quest:", questId);
  };

  const handleLeaderboardPress = () => {
    console.log("Leaderboard pressed");
  };

  return (
    <View style={style.root}>
      <HeaderBar title="Today" coins={233} />

      <ScrollView
        contentContainerStyle={style.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {activeLesson && (
          <ActiveLessonCard
            lesson={activeLesson.lesson}
            progress={activeLesson.runtime.progress}
            minutesLeft={activeLesson.runtime.minutesLeft}
            remainingMs={activeLesson.runtime.remainingMs}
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
          quest={ACTIVE_QUEST_SEED}
          leaderboard={LEADERBOARD_PREVIEW_SEED}
          onActionPress={handleScanQuest}
          onLeaderboardPress={handleLeaderboardPress}
        />
      </ScrollView>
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
    gap: 12,
  },
});
