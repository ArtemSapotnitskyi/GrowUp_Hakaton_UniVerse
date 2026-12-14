import {
  FeaturedLessonEntry,
  LessonItem,
  LessonRuntimeInfo,
  OrganizedDaySchedule,
  RegularLessonEntry,
} from "../types";

export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function parseTimeToMinutes(time: string): number {
  const [hoursStr, minutesStr] = time.split(":");
  const hours = Number(hoursStr);
  const minutes = Number(minutesStr);
  return hours * 60 + minutes;
}

export function formatMinutesToTime(totalMinutes: number): string {
  const clamped = ((totalMinutes % 1440) + 1440) % 1440;
  const hours = String(Math.floor(clamped / 60)).padStart(2, "0");
  const minutes = String(clamped % 60).padStart(2, "0");
  return `${hours}:${minutes}`;
}

export function formatCurrentTime(date: Date): string {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

export function formatStartsIn(totalMinutes: number): string {
  const safeMinutes = Math.max(1, totalMinutes);

  if (safeMinutes < 60) {
    return `Starts in ${safeMinutes} min`;
  }

  const hours = Math.floor(safeMinutes / 60);
  const minutes = safeMinutes % 60;

  if (minutes === 0) {
    return `Starts in ${hours}h`;
  }

  return `Starts in ${hours}h ${minutes}m`;
}

export function formatUpcomingLessonStatus(
  lessonDateKey: string,
  minutesUntilStart: number,
  now: Date = new Date(),
): string {
  const todayKey = toDateKey(now);

  if (lessonDateKey === todayKey) {
    return formatStartsIn(minutesUntilStart);
  }

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = parseDateKey(lessonDateKey);
  const diffDays = Math.round(
    (target.getTime() - today.getTime()) / (24 * 60 * 60 * 1000),
  );

  if (diffDays === 1) {
    return "Tomorrow";
  }

  return target.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function getLessonRuntimeInfo(
  lesson: LessonItem,
  now: Date,
): LessonRuntimeInfo {
  const todayKey = toDateKey(now);

  if (lesson.date < todayKey) {
    return {
      status: "past",
      progress: 1,
      minutesLeft: 0,
      minutesUntilStart: 0,
      remainingMs: 0,
    };
  }

  if (lesson.date > todayKey) {
    return {
      status: "upcoming",
      progress: 0,
      minutesLeft: 0,
      minutesUntilStart: 0,
      remainingMs: 0,
    };
  }

  const nowSeconds =
    now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const startSeconds = parseTimeToMinutes(lesson.startTime) * 60;
  const endSeconds = parseTimeToMinutes(lesson.endTime) * 60;

  if (nowSeconds < startSeconds) {
    const secondsUntilStart = startSeconds - nowSeconds;
    return {
      status: "upcoming",
      progress: 0,
      minutesLeft: 0,
      minutesUntilStart: Math.max(1, Math.ceil(secondsUntilStart / 60)),
      remainingMs: 0,
    };
  }

  if (nowSeconds >= endSeconds) {
    return {
      status: "past",
      progress: 1,
      minutesLeft: 0,
      minutesUntilStart: 0,
      remainingMs: 0,
    };
  }

  const durationSeconds = Math.max(1, endSeconds - startSeconds);
  const elapsedSeconds = nowSeconds - startSeconds;
  const remainingSeconds = Math.max(0, endSeconds - nowSeconds);

  return {
    status: "now",
    progress: Math.min(1, Math.max(0, elapsedSeconds / durationSeconds)),
    minutesLeft: Math.max(1, Math.ceil(remainingSeconds / 60)),
    minutesUntilStart: 0,
    remainingMs: remainingSeconds * 1000,
  };
}

export function sortLessonsByTime(lessons: LessonItem[]): LessonItem[] {
  return [...lessons].sort(
    (a, b) => parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime),
  );
}

export function organizeDaySchedule(
  lessons: LessonItem[],
  now: Date,
  includeFeatured: boolean,
): OrganizedDaySchedule {
  const sorted = sortLessonsByTime(lessons);
  const evaluated = sorted.map((lesson) => ({
    lesson,
    runtime: getLessonRuntimeInfo(lesson, now),
  }));

  if (!includeFeatured) {
    return {
      featured: null,
      regular: evaluated.map(({ lesson, runtime }) => ({
        lesson,
        status: runtime.status === "past" ? "past" : "upcoming",
      })),
    };
  }

  const nowItems = evaluated.filter((item) => item.runtime.status === "now");
  const upcomingItems = evaluated.filter(
    (item) => item.runtime.status === "upcoming",
  );
  const pastItems = evaluated.filter((item) => item.runtime.status === "past");

  let featured: FeaturedLessonEntry | null = null;
  let remainingUpcoming: RegularLessonEntry[] = [];

  if (nowItems.length > 0) {
    const [current, ...overlappingNow] = nowItems;
    featured = {
      lesson: current.lesson,
      status: "now",
      runtime: current.runtime,
    };
    remainingUpcoming = [...overlappingNow, ...upcomingItems].map((item) => ({
      lesson: item.lesson,
      status: "upcoming",
    }));
  } else if (upcomingItems.length > 0) {
    const [nextUp, ...restUpcoming] = upcomingItems;
    featured = {
      lesson: nextUp.lesson,
      status: "upcoming",
      runtime: nextUp.runtime,
    };
    remainingUpcoming = restUpcoming.map((item) => ({
      lesson: item.lesson,
      status: "upcoming",
    }));
  }

  const finishedAtBottom: RegularLessonEntry[] = pastItems.map((item) => ({
    lesson: item.lesson,
    status: "past",
  }));

  return {
    featured,
    regular: [...remainingUpcoming, ...finishedAtBottom],
  };
}

export function getHomeFeaturedLesson(
  lessons: LessonItem[],
  now: Date,
): FeaturedLessonEntry | null {
  const todayKey = toDateKey(now);
  const todayLessons = lessons.filter((item) => item.date === todayKey);
  const todayFeatured = organizeDaySchedule(todayLessons, now, true).featured;

  if (todayFeatured) {
    return todayFeatured;
  }

  const nextFutureLesson = [...lessons]
    .filter((item) => item.date > todayKey)
    .sort((a, b) => {
      if (a.date !== b.date) {
        return a.date.localeCompare(b.date);
      }
      return parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime);
    })[0];

  if (!nextFutureLesson) {
    return null;
  }

  return {
    lesson: nextFutureLesson,
    status: "upcoming",
    runtime: getLessonRuntimeInfo(nextFutureLesson, now),
  };
}
