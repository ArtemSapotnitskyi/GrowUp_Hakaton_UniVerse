import { useMemo, useState } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import HeaderBar from "@/components/ui/HeaderBar/HeaderBar";
import WeekSelector from "../components/WeekSelector";
import ActiveLessonCard from "../components/ActiveLessonCard";
import LessonCard from "../components/LessonCard";
import { SCHEDULE_SEED } from "../data/seed";
import { LessonItem } from "../types";
import { addDays, normalizeDate } from "../utils/weekHelpers";
import {
  formatCurrentTime,
  organizeDaySchedule,
  toDateKey,
} from "../utils/lessonHelpers";
import { useActiveScreenClock } from "@/shared/hooks/useActiveScreenClock";

export default function ScheduleScreen() {
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState<Date>(() =>
    normalizeDate(new Date()),
  );

  const isTodaySelected = toDateKey(selectedDate) === toDateKey(new Date());
  const { now, isScreenActive } = useActiveScreenClock(isTodaySelected);

  const daySchedule = useMemo(() => {
    const selectedKey = toDateKey(selectedDate);
    const filtered = SCHEDULE_SEED.filter(
      (lesson) => lesson.date === selectedKey,
    );
    return organizeDaySchedule(filtered, now, isTodaySelected);
  }, [selectedDate, now, isTodaySelected]);

  const handlePrevWeek = () => {
    setSelectedDate((prev) => addDays(prev, -7));
  };

  const handleNextWeek = () => {
    setSelectedDate((prev) => addDays(prev, 7));
  };

  const handleCheckIn = (lesson: LessonItem) => {
    console.log("Check in:", lesson.id);
  };

  const handleRoute = (lesson: LessonItem) => {
    router.navigate({
      pathname: "/(main)/map",
      params: { location: lesson.location },
    });
  };

  const isEmpty = !daySchedule.featured && daySchedule.regular.length === 0;

  return (
    <View style={styles.root}>
      <HeaderBar title="My Schedule" coins={233} />

      <View style={styles.selectorWrapper}>
        <WeekSelector
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          onPrevWeek={handlePrevWeek}
          onNextWeek={handleNextWeek}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {isEmpty ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No classes on this day</Text>
            <Text style={styles.emptySubtitle}>
              Enjoy your free time or pick another day in the week above.
            </Text>
          </View>
        ) : (
          <>
            {daySchedule.featured && (
              <ActiveLessonCard
                key={daySchedule.featured.lesson.id}
                lesson={daySchedule.featured.lesson}
                status={daySchedule.featured.status}
                progress={daySchedule.featured.runtime.progress}
                minutesLeft={daySchedule.featured.runtime.minutesLeft}
                minutesUntilStart={
                  daySchedule.featured.runtime.minutesUntilStart
                }
                remainingMs={daySchedule.featured.runtime.remainingMs}
                currentTime={formatCurrentTime(now)}
                isActiveScreen={isScreenActive}
                onCheckInPress={handleCheckIn}
                onRoutePress={handleRoute}
              />
            )}

            {daySchedule.regular.map(({ lesson, status }) => (
              <LessonCard
                key={lesson.id}
                lesson={lesson}
                status={status}
                onRoutePress={handleRoute}
              />
            ))}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#F4F2EE",
  },
  selectorWrapper: {
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 14,
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    gap: 6,
  },
  emptyTitle: {
    fontFamily: "Onest_700Bold",
    fontSize: 16,
    color: "#17161A",
  },
  emptySubtitle: {
    fontFamily: "Onest_400Regular",
    fontSize: 14,
    color: "#5F5A55",
    textAlign: "center",
  },
});
