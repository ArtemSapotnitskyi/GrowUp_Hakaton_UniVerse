import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  PanResponder,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
} from "lucide-react-native";

export type NotificationVariant = "error" | "success" | "info" | "warning";

interface NotificationBannerProps {
  visible: boolean;
  message: string | null;
  title?: string;
  variant?: NotificationVariant;
  duration?: number;
  triggerKey?: number | string;
  onHide: () => void;
}

interface BannerContent {
  title: string;
  message: string;
  variant: NotificationVariant;
}

const HIDDEN_Y = -140;
const DISMISS_DISTANCE = -28;
const DISMISS_VELOCITY = -0.45;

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
  warning: {
    defaultTitle: "Coming soon",
    accentColor: "#A15C00",
    badgeBg: "#FCEFD9",
    Icon: AlertTriangle,
  },
};

export default function NotificationBanner({
  visible,
  message,
  title,
  variant = "error",
  duration = 4000,
  triggerKey,
  onHide,
}: NotificationBannerProps) {
  const insets = useSafeAreaInsets();

  const [isMounted, setIsMounted] = useState(false);
  const [content, setContent] = useState<BannerContent | null>(null);

  const translateY = useRef(new Animated.Value(HIDDEN_Y)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  const isMountedRef = useRef(false);
  const isDismissingRef = useRef(false);
  const animTokenRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Keep latest props accessible inside PanResponder without recreating it
  const onHideRef = useRef(onHide);
  const durationRef = useRef(duration);
  onHideRef.current = onHide;
  durationRef.current = duration;

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const animateOut = useCallback(
    (notifyParent: boolean, exitDuration = 230) => {
      if (!isMountedRef.current || isDismissingRef.current) return;

      clearTimer();
      isDismissingRef.current = true;
      const token = ++animTokenRef.current;

      Animated.parallel([
        Animated.timing(translateY, {
          toValue: HIDDEN_Y,
          duration: exitDuration,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: Math.max(140, exitDuration - 30),
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (!finished || token !== animTokenRef.current) return;
        isMountedRef.current = false;
        isDismissingRef.current = false;
        setIsMounted(false);
        if (notifyParent) {
          onHideRef.current();
        }
      });
    },
    [clearTimer, opacity, translateY],
  );

  const startTimer = useCallback(() => {
    clearTimer();
    if (durationRef.current <= 0) return;
    timerRef.current = setTimeout(() => {
      animateOut(true);
    }, durationRef.current);
  }, [animateOut, clearTimer]);

  const animateIn = useCallback(() => {
    clearTimer();
    const token = ++animTokenRef.current;
    isDismissingRef.current = false;

    if (!isMountedRef.current) {
      translateY.setValue(HIDDEN_Y);
      opacity.setValue(0);
    }

    isMountedRef.current = true;
    setIsMounted(true);

    Animated.parallel([
      Animated.spring(translateY, {
        toValue: 0,
        damping: 20,
        stiffness: 190,
        mass: 0.9,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (!finished || token !== animTokenRef.current) return;
      startTimer();
    });
  }, [clearTimer, opacity, startTimer, translateY]);

  useEffect(() => {
    if (visible && message) {
      const cfg = VARIANT_CONFIG[variant];
      setContent({
        title: title ?? cfg.defaultTitle,
        message,
        variant,
      });
      animateIn();
    } else if (isMountedRef.current && !isDismissingRef.current) {
      animateOut(false);
    }
  }, [visible, message, title, variant, triggerKey, animateIn, animateOut]);

  useEffect(() => {
    return () => clearTimer();
  }, [clearTimer]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dy) > 2,
      onPanResponderGrant: () => {
        clearTimer();
        translateY.stopAnimation();
        opacity.stopAnimation();
      },
      onPanResponderMove: (_, gesture) => {
        if (gesture.dy < 0) {
          // Follow finger 1:1 when swiping up
          translateY.setValue(gesture.dy);
        } else {
          // Apply iOS-like rubber-band resistance when pulling down
          const damped = gesture.dy / (1 + gesture.dy * 0.03);
          translateY.setValue(damped);
        }
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dy < DISMISS_DISTANCE || gesture.vy < DISMISS_VELOCITY) {
          animateOut(true, 170);
          return;
        }

        // Spring back into place and resume auto-dismiss timer
        Animated.spring(translateY, {
          toValue: 0,
          damping: 18,
          stiffness: 230,
          mass: 0.8,
          useNativeDriver: true,
        }).start(() => {
          if (isMountedRef.current && !isDismissingRef.current) {
            startTimer();
          }
        });
      },
      onPanResponderTerminate: () => {
        Animated.spring(translateY, {
          toValue: 0,
          damping: 18,
          stiffness: 230,
          mass: 0.8,
          useNativeDriver: true,
        }).start(() => {
          if (isMountedRef.current && !isDismissingRef.current) {
            startTimer();
          }
        });
      },
    }),
  ).current;

  if (!isMounted || !content) return null;

  const { accentColor, badgeBg, Icon } = VARIANT_CONFIG[content.variant];

  // Subtle fade while dragging upward
  const dragOpacity = translateY.interpolate({
    inputRange: [-110, -24, 0],
    outputRange: [0.15, 0.92, 1],
    extrapolate: "clamp",
  });

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        styles.wrapper,
        {
          top: insets.top + 8,
          opacity: Animated.multiply(opacity, dragOpacity),
          transform: [{ translateY }],
        },
      ]}
      accessibilityRole="alert"
    >
      <View style={styles.card}>
        <View style={[styles.iconBadge, { backgroundColor: badgeBg }]}>
          <Icon size={20} color={accentColor} />
        </View>

        <View style={styles.textBlock}>
          <View style={styles.headerRow}>
            <Text style={styles.title} numberOfLines={1}>
              {content.title}
            </Text>
            <Text style={styles.timeLabel}>now</Text>
          </View>
          <Text style={styles.message} numberOfLines={3}>
            {content.message}
          </Text>
        </View>
      </View>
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
});
