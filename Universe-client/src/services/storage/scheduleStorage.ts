import AsyncStorage from "@react-native-async-storage/async-storage";
import { LessonItem } from "@/feature/schedule/types";

const SCHEDULE_KEY = "universe_schedule_cache";

export const scheduleStorage = {
  async getLessons(): Promise<LessonItem[]> {
    try {
      const raw = await AsyncStorage.getItem(SCHEDULE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as LessonItem[]) : [];
    } catch {
      return [];
    }
  },

  async saveLessons(lessons: LessonItem[]): Promise<void> {
    await AsyncStorage.setItem(SCHEDULE_KEY, JSON.stringify(lessons));
  },

  async patchLesson(
    lessonId: string,
    patch: Partial<LessonItem>,
  ): Promise<LessonItem[]> {
    const current = await this.getLessons();
    if (current.length === 0) return current;

    const updated = current.map((item) =>
      item.id === lessonId ? { ...item, ...patch } : item,
    );
    await this.saveLessons(updated);
    return updated;
  },

  async clear(): Promise<void> {
    await AsyncStorage.removeItem(SCHEDULE_KEY);
  },
};
