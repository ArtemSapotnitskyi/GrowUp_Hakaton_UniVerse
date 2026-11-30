import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Href, usePathname, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";

interface HeaderBarProps {
  title: string;
  subtitle?: string;
  coins?: number;
  showProfileButton?: boolean;
  onCoinsPress?: () => void;
  onProfilePress?: () => void;
}

const CoinIcon = () => (
  <Svg width={22} height={22} viewBox="0 0 22 22" fill="none">
    <Circle cx={11} cy={11} r={9.5} fill="#D09312" />
    <Circle
      cx={11}
      cy={11}
      r={5.3}
      fill="#D09312"
      stroke="#FBF0D4"
      strokeWidth={2}
    />
  </Svg>
);

const ProfileIcon = () => (
  <Svg width={26} height={26} viewBox="0 0 24 24" fill="none">
    <Circle cx={12} cy={8} r={3.5} stroke="#17161A" strokeWidth={2} />
    <Path
      d="M5.5 19.5C5.5 16.4624 8.41015 14 12 14C15.5899 14 18.5 16.4624 18.5 19.5"
      stroke="#17161A"
      strokeWidth={2}
      strokeLinecap="round"
    />
  </Svg>
);

function formatTodayDate(): string {
  const now = new Date();
  const weekday = now.toLocaleDateString("en-GB", { weekday: "long" });
  const day = now.getDate();
  const month = now.toLocaleDateString("en-GB", { month: "long" });
  return `${weekday}, ${day} ${month}`;
}

export default function HeaderBar({
  title,
  subtitle,
  coins = 233,
  showProfileButton = true,
  onCoinsPress,
  onProfilePress,
}: HeaderBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const dateText = subtitle ?? formatTodayDate();

  const handleCoinsPress = () => {
    if (onCoinsPress) {
      onCoinsPress();
      return;
    }

    if (pathname !== "/shop" && !pathname.startsWith("/shop/")) {
      router.navigate("/(main)/shop");
    }
  };

  const handleProfilePress = () => {
    if (onProfilePress) {
      onProfilePress();
      return;
    }

    if (pathname !== "/profile") {
      router.navigate("/(main)/profile" as Href);
    }
  };

  return (
    <View style={[styles.root, { paddingTop: Math.max(insets.top, 16) + 8 }]}>
      <View style={styles.leftBlock}>
        <Text style={styles.dateText} numberOfLines={1}>
          {dateText}
        </Text>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
      </View>

      <View style={styles.rightBlock}>
        <Pressable
          onPress={handleCoinsPress}
          accessibilityRole="button"
          accessibilityLabel={`Coins balance: ${coins}`}
          style={({ pressed }) => [styles.coinPill, pressed && styles.pressed]}
        >
          <CoinIcon />
          <Text style={styles.coinText}>{coins}</Text>
        </Pressable>

        {showProfileButton && (
          <Pressable
            onPress={handleProfilePress}
            accessibilityRole="button"
            accessibilityLabel="Open profile"
            style={({ pressed }) => [
              styles.profileBtn,
              pressed && styles.pressed,
            ]}
          >
            <ProfileIcon />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 14,
    backgroundColor: "#F6F5F0",
  },
  leftBlock: {
    flex: 1,
    paddingRight: 12,
  },
  dateText: {
    fontFamily: "Onest_400Regular",
    fontSize: 15,
    color: "#5F5A55",
    marginBottom: 2,
  },
  title: {
    fontFamily: "Onest_700Bold",
    fontSize: 30,
    lineHeight: 36,
    color: "#17161A",
    letterSpacing: -0.5,
  },
  rightBlock: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  coinPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FBF0D4",
    height: 44,
    paddingHorizontal: 14,
    borderRadius: 22,
    gap: 8,
  },
  coinText: {
    fontFamily: "Onest_700Bold",
    fontSize: 17,
    color: "#6D4900",
  },
  profileBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#EFECE6",
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.96 }],
  },
});
