import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import Svg, { Path } from "react-native-svg";
import {
  DEFAULT_NOTIFICATION_SETTINGS,
  NotificationSettings,
  notificationSettingsStorage,
  ReminderLeadMinutes,
} from "@/services/storage/notificationSettingsStorage";
import { notificationsService } from "@/services/notifications.service";
import { scheduleService } from "@/services/schedule.service";

interface NotificationsModalProps {
  visible: boolean;
  onClose: () => void;
}

const LEAD_TIME_OPTIONS: ReminderLeadMinutes[] = [10, 15, 30];

const CloseIcon = () => (
  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
    <Path
      d="M6 6L18 18M18 6L6 18"
      stroke="#5F5A55"
      strokeWidth={2.2}
      strokeLinecap="round"
    />
  </Svg>
);

export default function NotificationsModal({
  visible,
  onClose,
}: NotificationsModalProps) {
  const [settings, setSettings] = useState<NotificationSettings>(
    DEFAULT_NOTIFICATION_SETTINGS,
  );
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!visible) return;

    let active = true;
    setIsLoading(true);

    Promise.all([
      notificationSettingsStorage.get(),
      notificationsService.getPermissionStatus(),
    ])
      .then(([saved, status]) => {
        if (!active) return;
        setSettings(saved);
        setPermissionDenied(status === "denied");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [visible]);

  const updateField = <K extends keyof NotificationSettings>(
    key: K,
    value: NotificationSettings[K],
  ) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const hasAnyEnabled =
    settings.classReminders ||
    settings.announcements ||
    settings.quests ||
    settings.eventsAndMarket;

  const handleSave = async () => {
    if (isSaving) return;
    setIsSaving(true);

    try {
      if (hasAnyEnabled) {
        const granted = await notificationsService.requestPermission();
        setPermissionDenied(!granted);
      }

      await notificationSettingsStorage.save(settings);

      const cachedLessons = await scheduleService.getCachedLessons();
      await notificationsService.syncClassReminders(cachedLessons, settings);

      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Notifications</Text>

            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close notifications settings"
              style={({ pressed }) => [
                styles.closeBtn,
                pressed && styles.pressed,
              ]}
            >
              <CloseIcon />
            </Pressable>
          </View>

          {isLoading ? (
            <View style={styles.loaderWrap}>
              <ActivityIndicator size="small" color="#003C7D" />
            </View>
          ) : (
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.list}
            >
              {permissionDenied && (
                <View style={styles.permissionBanner}>
                  <Text style={styles.permissionText}>
                    Notifications are turned off in system settings.
                  </Text>
                  <Pressable
                    onPress={() => Linking.openSettings()}
                    style={({ pressed }) => [
                      styles.settingsLink,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.settingsLinkText}>Open</Text>
                  </Pressable>
                </View>
              )}

              <View style={styles.rowBlock}>
                <View style={styles.row}>
                  <View style={styles.rowText}>
                    <Text style={styles.rowTitle}>Class reminders</Text>
                    <Text style={styles.rowSubtitle}>
                      Offline alerts before class
                    </Text>
                  </View>
                  <Switch
                    value={settings.classReminders}
                    onValueChange={(v) => updateField("classReminders", v)}
                    trackColor={{ false: "#DDD8CE", true: "#003C7D" }}
                    thumbColor="#FFFFFF"
                    ios_backgroundColor="#DDD8CE"
                  />
                </View>

                {settings.classReminders && (
                  <View style={styles.segmentedRow}>
                    {LEAD_TIME_OPTIONS.map((minutes) => {
                      const isSelected =
                        settings.reminderMinutesBefore === minutes;
                      return (
                        <Pressable
                          key={minutes}
                          onPress={() =>
                            updateField("reminderMinutesBefore", minutes)
                          }
                          style={({ pressed }) => [
                            styles.segment,
                            isSelected && styles.segmentSelected,
                            pressed && styles.pressed,
                          ]}
                        >
                          <Text
                            style={[
                              styles.segmentText,
                              isSelected && styles.segmentTextSelected,
                            ]}
                          >
                            {minutes} min before
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                )}
              </View>

              <View style={styles.divider} />

              <View style={styles.row}>
                <View style={styles.rowText}>
                  <Text style={styles.rowTitle}>Announcements</Text>
                  <Text style={styles.rowSubtitle}>
                    Deanery & schedule updates
                  </Text>
                </View>
                <Switch
                  value={settings.announcements}
                  onValueChange={(v) => updateField("announcements", v)}
                  trackColor={{ false: "#DDD8CE", true: "#003C7D" }}
                  thumbColor="#FFFFFF"
                  ios_backgroundColor="#DDD8CE"
                />
              </View>

              <View style={styles.divider} />

              <View style={styles.row}>
                <View style={styles.rowText}>
                  <Text style={styles.rowTitle}>Quests & rewards</Text>
                  <Text style={styles.rowSubtitle}>
                    New quests and coin drops
                  </Text>
                </View>
                <Switch
                  value={settings.quests}
                  onValueChange={(v) => updateField("quests", v)}
                  trackColor={{ false: "#DDD8CE", true: "#003C7D" }}
                  thumbColor="#FFFFFF"
                  ios_backgroundColor="#DDD8CE"
                />
              </View>

              <View style={styles.divider} />

              <View style={styles.row}>
                <View style={styles.rowText}>
                  <Text style={styles.rowTitle}>Events & Market</Text>
                  <Text style={styles.rowSubtitle}>
                    Campus events and new items
                  </Text>
                </View>
                <Switch
                  value={settings.eventsAndMarket}
                  onValueChange={(v) => updateField("eventsAndMarket", v)}
                  trackColor={{ false: "#DDD8CE", true: "#003C7D" }}
                  thumbColor="#FFFFFF"
                  ios_backgroundColor="#DDD8CE"
                />
              </View>
            </ScrollView>
          )}

          <Pressable
            onPress={handleSave}
            disabled={isSaving || isLoading}
            style={({ pressed }) => [
              styles.saveBtn,
              (isSaving || isLoading) && styles.saveBtnDisabled,
              pressed && styles.pressed,
            ]}
          >
            {isSaving ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.saveBtnText}>Save</Text>
            )}
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(23, 22, 26, 0.42)",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  sheet: {
    backgroundColor: "#F6F5F0",
    borderRadius: 26,
    padding: 22,
    maxHeight: "80%",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  title: {
    fontFamily: "Onest_800ExtraBold",
    fontSize: 22,
    letterSpacing: -0.4,
    color: "#17161A",
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#EAE6DE",
    alignItems: "center",
    justifyContent: "center",
  },
  loaderWrap: {
    paddingVertical: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  list: {
    paddingBottom: 14,
  },
  permissionBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    backgroundColor: "#FBF0D4",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginTop: 6,
    marginBottom: 8,
  },
  permissionText: {
    flex: 1,
    fontFamily: "Onest_500Medium",
    fontSize: 13,
    lineHeight: 17,
    color: "#6D4900",
  },
  settingsLink: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: "#F2E2B8",
  },
  settingsLinkText: {
    fontFamily: "Onest_700Bold",
    fontSize: 13,
    color: "#6D4900",
  },
  rowBlock: {
    paddingBottom: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 14,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 16,
    color: "#17161A",
  },
  rowSubtitle: {
    fontFamily: "Onest_400Regular",
    fontSize: 13,
    color: "#736D66",
  },
  divider: {
    height: 1,
    backgroundColor: "#E8E4DC",
  },
  segmentedRow: {
    flexDirection: "row",
    gap: 8,
    paddingBottom: 12,
  },
  segment: {
    flex: 1,
    height: 36,
    borderRadius: 11,
    backgroundColor: "#EAE6DE",
    alignItems: "center",
    justifyContent: "center",
  },
  segmentSelected: {
    backgroundColor: "#D0E5FB",
  },
  segmentText: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 12,
    color: "#5F5A55",
  },
  segmentTextSelected: {
    color: "#003C7D",
  },
  saveBtn: {
    backgroundColor: "#003C7D",
    height: 48,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
  },
  saveBtnDisabled: {
    opacity: 0.6,
  },
  saveBtnText: {
    fontFamily: "Onest_700Bold",
    fontSize: 15,
    color: "#FFFFFF",
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.98 }],
  },
});
