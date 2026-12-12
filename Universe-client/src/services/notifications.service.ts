import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import { LessonItem } from "@/feature/schedule/types";
import { NotificationSettings } from "./storage/notificationSettingsStorage";

const MAX_SCHEDULED_LESSONS = 20;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

function parseLessonStartDate(dateStr: string, startTime: string): Date | null {
  const [year, month, day] = dateStr.split("-").map(Number);
  const [hours, minutes] = startTime.split(":").map(Number);

  if (!year || !month || !day || Number.isNaN(hours) || Number.isNaN(minutes)) {
    return null;
  }

  return new Date(year, month - 1, day, hours, minutes, 0, 0);
}

export const notificationsService = {
  async getPermissionStatus(): Promise<Notifications.PermissionStatus> {
    const { status } = await Notifications.getPermissionsAsync();
    return status;
  },

  async requestPermission(): Promise<boolean> {
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("campus-reminders", {
        name: "Campus Reminders",
        importance: Notifications.AndroidImportance.HIGH,
        sound: "default",
      });
    }

    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();

    if (existingStatus === "granted") return true;

    const { status } = await Notifications.requestPermissionsAsync();
    return status === "granted";
  },

  async syncClassReminders(
    lessons: LessonItem[],
    settings: NotificationSettings,
  ): Promise<number> {
    await Notifications.cancelAllScheduledNotificationsAsync();

    if (!settings.classReminders) {
      return 0;
    }

    const granted = await this.requestPermission();
    if (!granted) {
      return 0;
    }

    const now = Date.now();
    const leadMs = settings.reminderMinutesBefore * 60 * 1000;

    const upcoming = lessons
      .filter((lesson) => !lesson.checkedIn)
      .map((lesson) => {
        const start = parseLessonStartDate(lesson.date, lesson.startTime);
        if (!start) return null;
        return {
          lesson,
          triggerDate: new Date(start.getTime() - leadMs),
        };
      })
      .filter(
        (item): item is { lesson: LessonItem; triggerDate: Date } =>
          item !== null && item.triggerDate.getTime() > now,
      )
      .sort((a, b) => a.triggerDate.getTime() - b.triggerDate.getTime())
      .slice(0, MAX_SCHEDULED_LESSONS);

    for (const { lesson, triggerDate } of upcoming) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: `${lesson.title} in ${settings.reminderMinutesBefore} min`,
          body: `${lesson.location} · Check-in opens soon`,
          sound: "default",
          data: { lessonId: lesson.id, screen: "schedule" },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: triggerDate,
          ...(Platform.OS === "android"
            ? { channelId: "campus-reminders" }
            : {}),
        },
      });
    }

    return upcoming.length;
  },
};
