import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { findDefaultAvatar } from "../data/defaultAvatars";

export const CoinBadgeIcon = ({ size = 20 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 22 22" fill="none">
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

export const BackIcon = () => (
  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
    <Path
      d="M15 6L9 12L15 18"
      stroke="#17161A"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const ClockIcon = ({ color = "#003C7D" }: { color?: string }) => (
  <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
    <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={2.2} />
    <Path
      d="M12 7.5V12L15 14"
      stroke={color}
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const CrownIcon = () => (
  <Svg width={24} height={18} viewBox="0 0 24 18" fill="none">
    <Path
      d="M2 15L4.5 4.5L9.5 9.5L12 3L14.5 9.5L19.5 4.5L22 15H2Z"
      fill="#E5A91A"
      stroke="#E5A91A"
      strokeWidth={1.6}
      strokeLinejoin="round"
    />
  </Svg>
);

export const EditPencilIcon = ({
  color = "#17161A",
  size = 18,
}: {
  color?: string;
  size?: number;
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M16.5 3.5L20.5 7.5L8 20H4V16L16.5 3.5Z"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const CloseIcon = ({ color = "#5F5A55" }: { color?: string }) => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M6 6L18 18M18 6L6 18"
      stroke={color}
      strokeWidth={2.2}
      strokeLinecap="round"
    />
  </Svg>
);

interface AvatarProps {
  avatarUrl?: string;
  userName: string;
  size: number;
  borderColor?: string;
  borderWidth?: number;
}

export function UserAvatar({
  avatarUrl,
  userName,
  size,
  borderColor,
  borderWidth = 0,
}: AvatarProps) {
  const preset = findDefaultAvatar(avatarUrl);
  const isRemoteImage =
    !preset &&
    Boolean(avatarUrl) &&
    (avatarUrl!.startsWith("http") ||
      avatarUrl!.startsWith("file") ||
      avatarUrl!.startsWith("data:"));

  const fallbackChars = userName.replace(/^@/, "").slice(0, 2).toUpperCase();

  return (
    <View
      style={[
        styles.avatarWrap,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: preset ? preset.bg : "#E4E0D8",
          borderColor,
          borderWidth,
        },
      ]}
    >
      {preset ? (
        <Image
          source={preset.source}
          style={styles.avatarImage}
          resizeMode="cover"
        />
      ) : isRemoteImage ? (
        <Image
          source={{ uri: avatarUrl }}
          style={styles.avatarImage}
          resizeMode="cover"
        />
      ) : (
        <Text style={[styles.initials, { fontSize: size * 0.34 }]}>
          {fallbackChars || "?"}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  avatarWrap: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  initials: {
    fontFamily: "Onest_700Bold",
    color: "#5F5A55",
  },
});
