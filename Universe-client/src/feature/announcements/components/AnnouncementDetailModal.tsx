import React, { useEffect, useRef } from "react";
import {
  Animated,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { AnnouncementCategory, CampusAnnouncement } from "../types";

interface AnnouncementDetailModalProps {
  announcement: CampusAnnouncement | null;
  onClose: () => void;
  onOpenMap?: (location: string) => void;
}

const CATEGORY_STYLE: Record<
  AnnouncementCategory,
  { bg: string; color: string; label: string }
> = {
  urgent: { bg: "#FCEFD9", color: "#A15C00", label: "Alert" },
  academic: { bg: "#EBF3FC", color: "#003C7D", label: "Academic" },
  campus: { bg: "#F5E6EA", color: "#8A1C33", label: "Campus" },
  services: { bg: "#E8F5EC", color: "#1E6B3A", label: "Services" },
};

export default function AnnouncementDetailModal({
  announcement,
  onClose,
  onOpenMap,
}: AnnouncementDetailModalProps) {
  const insets = useSafeAreaInsets();
  const slideAnim = useRef(new Animated.Value(36)).current;

  useEffect(() => {
    if (announcement) {
      slideAnim.setValue(36);
      Animated.spring(slideAnim, {
        toValue: 0,
        damping: 24,
        stiffness: 260,
        mass: 0.9,
        useNativeDriver: true,
      }).start();
    }
  }, [announcement, slideAnim]);

  if (!announcement) return null;

  const badge = CATEGORY_STYLE[announcement.category];

  return (
    <Modal
      visible={Boolean(announcement)}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close announcement details"
        />

        <Animated.View
          style={[
            styles.sheet,
            {
              paddingBottom: Math.max(insets.bottom, 16) + 6,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <View style={styles.handleWrap}>
            <View style={styles.handle} />
          </View>

          <View style={styles.topRow}>
            <View style={styles.metaBadges}>
              <View
                style={[styles.categoryPill, { backgroundColor: badge.bg }]}
              >
                <Text style={[styles.categoryPillText, { color: badge.color }]}>
                  {badge.label}
                </Text>
              </View>
              <Text style={styles.timeText}>{announcement.publishedAt}</Text>
            </View>

            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close"
              style={({ pressed }) => [
                styles.closeBtn,
                pressed && styles.pressed,
              ]}
            >
              <Feather name="x" size={19} color="#17161A" />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollBody}
          >
            <View style={styles.titleBlock}>
              <Text style={styles.title}>{announcement.title}</Text>
              <Text style={styles.department}>
                Posted by {announcement.department}
              </Text>
            </View>

            {(announcement.effectiveTime || announcement.location) && (
              <View style={styles.detailsCard}>
                {announcement.effectiveTime && (
                  <View style={styles.detailRow}>
                    <View style={styles.detailIcon}>
                      <Feather name="clock" size={15} color="#003C7D" />
                    </View>
                    <Text style={styles.detailText}>
                      {announcement.effectiveTime}
                    </Text>
                  </View>
                )}

                {announcement.location && (
                  <View style={styles.detailRow}>
                    <View style={styles.detailIcon}>
                      <Feather name="map-pin" size={15} color="#003C7D" />
                    </View>
                    <Text style={styles.detailText}>
                      {announcement.location}
                    </Text>
                  </View>
                )}
              </View>
            )}

            <View style={styles.articleCard}>
              <Text style={styles.bodyText}>{announcement.body}</Text>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            {announcement.location && onOpenMap && (
              <Pressable
                onPress={() => onOpenMap(announcement.location!)}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.secondaryBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Feather name="map-pin" size={16} color="#17161A" />
                <Text style={styles.secondaryBtnText}>Map</Text>
              </Pressable>
            )}

            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.primaryBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.primaryBtnText}>Got it</Text>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(23, 22, 26, 0.52)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "#F6F5F0",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 18,
    paddingTop: 10,
    maxHeight: "86%",
    shadowColor: "#17161A",
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: -8 },
    elevation: 16,
  },
  handleWrap: {
    alignItems: "center",
    paddingBottom: 12,
  },
  handle: {
    width: 40,
    height: 4.5,
    borderRadius: 999,
    backgroundColor: "#DDD8CF",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  metaBadges: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  categoryPill: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
  },
  categoryPillText: {
    fontFamily: "Onest_700Bold",
    fontSize: 12,
  },
  timeText: {
    fontFamily: "Onest_500Medium",
    fontSize: 12.5,
    color: "#736D66",
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#EAE6DE",
    alignItems: "center",
    justifyContent: "center",
  },
  scrollBody: {
    gap: 12,
    paddingBottom: 8,
  },
  titleBlock: {
    gap: 4,
    paddingHorizontal: 2,
  },
  title: {
    fontFamily: "Onest_800ExtraBold",
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.45,
    color: "#17161A",
  },
  department: {
    fontFamily: "Onest_500Medium",
    fontSize: 13.5,
    color: "#6B665F",
  },
  detailsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#ECE8E1",
    padding: 13,
    gap: 10,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  detailIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: "#EBF3FC",
    alignItems: "center",
    justifyContent: "center",
  },
  detailText: {
    flex: 1,
    fontFamily: "Onest_600SemiBold",
    fontSize: 13.5,
    color: "#17161A",
  },
  articleCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#ECE8E1",
    padding: 16,
  },
  bodyText: {
    fontFamily: "Onest_400Regular",
    fontSize: 15,
    lineHeight: 23,
    color: "#2C2A2E",
  },
  footer: {
    flexDirection: "row",
    gap: 10,
    paddingTop: 14,
  },
  secondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingHorizontal: 18,
    height: 50,
    borderRadius: 16,
    backgroundColor: "#EAE6DE",
  },
  secondaryBtnText: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 15,
    color: "#17161A",
  },
  primaryBtn: {
    flex: 1,
    height: 50,
    borderRadius: 16,
    backgroundColor: "#003C7D",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnText: {
    fontFamily: "Onest_700Bold",
    fontSize: 15,
    color: "#FFFFFF",
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.975 }],
  },
});
