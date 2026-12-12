import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "@universe/notification_settings";

export type ReminderLeadMinutes = 10 | 15 | 30;

export interface NotificationSettings {
  classReminders: boolean;
  reminderMinutesBefore: ReminderLeadMinutes;
  announcements: boolean;
  quests: boolean;
  eventsAndMarket: boolean;
}

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  classReminders: true,
  reminderMinutesBefore: 15,
  announcements: true,
  quests: true,
  eventsAndMarket: false,
};

export const notificationSettingsStorage = {
  async get(): Promise<NotificationSettings> {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_NOTIFICATION_SETTINGS;
      return {
        ...DEFAULT_NOTIFICATION_SETTINGS,
        ...(JSON.parse(raw) as Partial<NotificationSettings>),
      };
    } catch {
      return DEFAULT_NOTIFICATION_SETTINGS;
    }
  },

  async save(settings: NotificationSettings): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  },

  async clear(): Promise<void> {
    await AsyncStorage.removeItem(STORAGE_KEY);
  },
};
