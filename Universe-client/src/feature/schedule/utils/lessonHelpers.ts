import { LessonItem, LessonRuntimeInfo } from "../types";

export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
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

export function getLessonRuntimeInfo(
  lesson: LessonItem,
  now: Date,
): LessonRuntimeInfo {
  const todayKey = toDateKey(now);

  if (lesson.date < todayKey) {
    return { status: "past", progress: 1, minutesLeft: 0, remainingMs: 0 };
  }

  if (lesson.date > todayKey) {
    return { status: "upcoming", progress: 0, minutesLeft: 0, remainingMs: 0 };
  }

  const nowSeconds =
    now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const startSeconds = parseTimeToMinutes(lesson.startTime) * 60;
  const endSeconds = parseTimeToMinutes(lesson.endTime) * 60;

  if (nowSeconds < startSeconds) {
    return { status: "upcoming", progress: 0, minutesLeft: 0, remainingMs: 0 };
  }

  if (nowSeconds >= endSeconds) {
    return { status: "past", progress: 1, minutesLeft: 0, remainingMs: 0 };
  }

  const durationSeconds = Math.max(1, endSeconds - startSeconds);
  const elapsedSeconds = nowSeconds - startSeconds;
  const remainingSeconds = Math.max(0, endSeconds - nowSeconds);

  return {
    status: "now",
    progress: Math.min(1, Math.max(0, elapsedSeconds / durationSeconds)),
    minutesLeft: Math.max(1, Math.ceil(remainingSeconds / 60)),
    remainingMs: remainingSeconds * 1000,
  };
}

export function sortLessonsByTime(lessons: LessonItem[]): LessonItem[] {
  return [...lessons].sort(
    (a, b) => parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime),
  );
}

export function formatCurrentTime(date: Date): string {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}
