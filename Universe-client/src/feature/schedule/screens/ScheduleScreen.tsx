import { useCallback, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import HeaderBar from "@/components/ui/HeaderBar/HeaderBar";
import QrScannerModal from "@/feature/quest/components/QrScannerModal";
import { scheduleService } from "@/services/schedule.service";
import { userStorage } from "@/services/storage/userStorage";
import { useActiveScreenClock } from "@/shared/hooks/useActiveScreenClock";
import ActiveLessonCard from "../components/ActiveLessonCard";
import LessonCard from "../components/LessonCard";
import WeekSelector from "../components/WeekSelector";
import { useLessonCheckIn } from "@/shared/hooks/useLessonCheckIn";
import { LessonItem } from "../types";
import {
  formatCurrentTime,
  organizeDaySchedule,
  toDateKey,
} from "../utils/lessonHelpers";
import { addDays, normalizeDate } from "../utils/weekHelpers";

export default function ScheduleScreen() {
  const router = useRouter();
  const hasLoadedRef = useRef(false);

  const [selectedDate, setSelectedDate] = useState<Date>(() =>
    normalizeDate(new Date()),
  );
  const [lessons, setLessons] = useState<LessonItem[]>([]);
  const [coins, setCoins] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const isTodaySelected = toDateKey(selectedDate) === toDateKey(new Date());
  const { now, isScreenActive } = useActiveScreenClock(isTodaySelected);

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

  const {
    checkingInLessonId,
    scannerQuest,
    handleCheckIn,
    handleQrScanSuccess,
    closeScanner,
  } = useLessonCheckIn({
    onLessonPatched: patchLessonInState,
    onCoinsUpdated: setCoins,
  });

  const syncSchedule = useCallback(
    async (options?: { showSpinner?: boolean; isActive?: () => boolean }) => {
      const canUpdate = () => (options?.isActive ? options.isActive() : true);

      if (options?.showSpinner) setIsLoading(true);

      const [cachedUser, cachedLessons] = await Promise.all([
        userStorage.getUser(),
        scheduleService.getCachedLessons(),
      ]);

      if (canUpdate()) {
        if (cachedUser) setCoins(cachedUser.coinsBalance);
        if (cachedLessons.length > 0) {
          setLessons(cachedLessons);
          setIsLoading(false);
        }
      }

      try {
        const freshLessons = await scheduleService.getLessons();
        if (!canUpdate()) return;
        setLessons(freshLessons);
        hasLoadedRef.current = true;
      } catch (err) {
        console.warn("Failed to load schedule:", err);
      } finally {
        if (!canUpdate()) return;
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [],
  );

  useFocusEffect(
    useCallback(() => {
      let active = true;
      syncSchedule({
        showSpinner: !hasLoadedRef.current,
        isActive: () => active,
      });

      return () => {
        active = false;
      };
    }, [syncSchedule]),
  );

  const handleRefresh = () => {
    setIsRefreshing(true);
    syncSchedule();
  };

  const daySchedule = useMemo(() => {
    const selectedKey = toDateKey(selectedDate);
    const filtered = lessons.filter((lesson) => lesson.date === selectedKey);
    return organizeDaySchedule(filtered, now, isTodaySelected);
  }, [lessons, selectedDate, now, isTodaySelected]);

  const handlePrevWeek = () => {
    setSelectedDate((prev) => addDays(prev, -7));
  };

  const handleNextWeek = () => {
    setSelectedDate((prev) => addDays(prev, 7));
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
      <HeaderBar title="My Schedule" coins={coins} />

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
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor="#003C7D"
          />
        }
      >
        {isLoading && lessons.length === 0 ? (
          <View style={styles.emptyCard}>
            <ActivityIndicator size="small" color="#003C7D" />
            <Text style={styles.emptySubtitle}>Loading schedule...</Text>
          </View>
        ) : isEmpty ? (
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
                isCheckingIn={
                  checkingInLessonId === daySchedule.featured.lesson.id
                }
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

      <QrScannerModal
        visible={Boolean(scannerQuest)}
        quest={scannerQuest}
        onScanSuccess={handleQrScanSuccess}
        onClose={closeScanner}
      />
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
