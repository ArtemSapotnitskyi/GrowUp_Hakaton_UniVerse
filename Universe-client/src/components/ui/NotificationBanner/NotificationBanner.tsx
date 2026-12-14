import React, { useEffect } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Animated, { SlideInUp, SlideOutUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react-native";

export type NotificationVariant = "error" | "success" | "info";

interface NotificationBannerProps {
  visible: boolean;
  message: string | null;
  title?: string;
  variant?: NotificationVariant;
  duration?: number;
  onHide: () => void;
}

const VARIANT_CONFIG: Record<
  NotificationVariant,
  {
    defaultTitle: string;
    accentColor: string;
    badgeBg: string;
    Icon: React.ComponentType<{ size?: number; color?: string }>;
  }
> = {
  error: {
    defaultTitle: "Sign-in error",
    accentColor: "#C62828",
    badgeBg: "#FDECEC",
    Icon: AlertCircle,
  },
  success: {
    defaultTitle: "Success",
    accentColor: "#15803D",
    badgeBg: "#EAF7EE",
    Icon: CheckCircle2,
  },
  info: {
    defaultTitle: "Notice",
    accentColor: "#003C7D",
    badgeBg: "#EAF1FA",
    Icon: Info,
  },
};

export default function NotificationBanner({
  visible,
  message,
  title,
  variant = "error",
  duration = 4000,
  onHide,
}: NotificationBannerProps) {
  const insets = useSafeAreaInsets();

  // Auto-dismiss banner after timeout
  useEffect(() => {
    if (!visible || !message || duration <= 0) return;

    const timer = setTimeout(onHide, duration);
    return () => clearTimeout(timer);
  }, [visible, message, duration, onHide]);

  if (!visible || !message) return null;

  const { defaultTitle, accentColor, badgeBg, Icon } = VARIANT_CONFIG[variant];

  return (
    <Animated.View
      entering={SlideInUp.duration(260)}
      exiting={SlideOutUp.duration(220)}
      style={[styles.wrapper, { top: insets.top + 8 }]}
      pointerEvents="box-none"
    >
      <TouchableOpacity
        activeOpacity={0.92}
        onPress={onHide}
        style={styles.card}
        accessibilityRole="alert"
      >
        <View style={[styles.iconBadge, { backgroundColor: badgeBg }]}>
          <Icon size={20} color={accentColor} />
        </View>

        <View style={styles.textBlock}>
          <View style={styles.headerRow}>
            <Text style={styles.title} numberOfLines={1}>
              {title ?? defaultTitle}
            </Text>
            <Text style={styles.timeLabel}>now</Text>
          </View>
          <Text style={styles.message} numberOfLines={3}>
            {message}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.closeButton}
          onPress={onHide}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Dismiss notification"
        >
          <X size={15} color="#736D66" />
        </TouchableOpacity>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: 14,
    right: 14,
    zIndex: 100,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "rgba(255, 255, 255, 0.98)",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E5E1D8",
    paddingHorizontal: 14,
    paddingVertical: 12,
    shadowColor: "#17161A",
    shadowOpacity: 0.14,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  textBlock: {
    flex: 1,
    gap: 2,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  title: {
    fontFamily: "Onest_700Bold",
    fontSize: 13.5,
    color: "#17161A",
    flex: 1,
  },
  timeLabel: {
    fontFamily: "Onest_400Regular",
    fontSize: 11.5,
    color: "#8B857D",
  },
  message: {
    fontFamily: "Onest_400Regular",
    fontSize: 13,
    lineHeight: 17.5,
    color: "#5F5A55",
  },
  closeButton: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#EFECE6",
    alignItems: "center",
    justifyContent: "center",
  },
});
