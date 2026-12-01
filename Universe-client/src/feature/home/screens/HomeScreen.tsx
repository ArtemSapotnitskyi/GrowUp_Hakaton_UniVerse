import { useMemo } from "react";
import { View, ScrollView, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import HeaderBar from "@/components/ui/HeaderBar/HeaderBar";
import ActiveLessonCard from "@/feature/schedule/components/ActiveLessonCard";
import Announcement from "@/feature/home/components/Announcement";
import AiAssistantCard from "@/feature/home/components/AiAssistantCard";
import QuestCard from "@/feature/home/components/QuestCard";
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

export default function HomeScreen() {
  const router = useRouter();
  const { now, isScreenActive } = useActiveScreenClock(true);
  const latestAnnouncement = ANNOUNCEMENTS_SEED[0];

  const featuredLesson = useMemo(() => {
    const todayKey = toDateKey(now);
    const todayLessons = SCHEDULE_SEED.filter((item) => item.date === todayKey);
    return organizeDaySchedule(todayLessons, now, true).featured;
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

  const handleLeaderboardPress = () => {
    router.navigate("/(main)/leaderboard");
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

  return (
    <View style={style.root}>
      <HeaderBar title="Today" coins={233} />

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
    gap: 16,
  },
});
