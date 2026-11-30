import React from "react";
import Svg, { Circle, Path } from "react-native-svg";
import { ProfileIconName } from "../types/index";

interface IconProps {
  color?: string;
  size?: number;
}

export const ProfileAvatarPlaceholder = () => (
  <Svg width={56} height={56} viewBox="0 0 24 24" fill="none">
    <Circle cx={12} cy={8} r={3.5} stroke="#17161A" strokeWidth={1.8} />
    <Path
      d="M5.5 19.5C5.5 16.4624 8.41015 14 12 14C15.5899 14 18.5 16.4624 18.5 19.5"
      stroke="#17161A"
      strokeWidth={1.8}
      strokeLinecap="round"
    />
  </Svg>
);

export const ChevronRightIcon = ({
  color = "#6E6963",
  size = 18,
}: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M9 6L15 12L9 18"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export function ProfileMenuIcon({
  name,
  color = "#17161A",
  size = 21,
}: IconProps & { name: ProfileIconName }) {
  switch (name) {
    case "bell":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M18 8A6 6 0 1 0 6 8C6 15 3 17 3 17H21C21 17 18 15 18 8Z"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M13.73 21A2 2 0 0 1 10.27 21"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case "shield":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 21.5C12 21.5 19.5 17.8 19.5 12V5.5L12 2.5L4.5 5.5V12C4.5 17.8 12 21.5 12 21.5Z"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M9.2 12L11.1 13.9L15 10"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case "flag":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M5 21V4"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M5 5H13L14 7H19V15H13L12 13H5"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case "help":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={1.8} />
          <Path
            d="M9.5 9.4C9.8 8.2 10.8 7.5 12 7.5C13.5 7.5 14.6 8.4 14.6 9.8C14.6 11.1 13.6 11.7 12.6 12.2C12.1 12.5 12 12.9 12 13.6"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
          />
          <Circle cx={12} cy={16.5} r={0.9} fill={color} />
        </Svg>
      );

    case "logout":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M9 21H5.5C4.67157 21 4 20.3284 4 19.5V4.5C4 3.67157 4.67157 3 5.5 3H9"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M16 17L21 12L16 7"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M21 12H9"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case "trash":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M4 7H20"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
          />
          <Path
            d="M9.5 4H14.5"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
          />
          <Path
            d="M6.5 7L7.3 19.1C7.36 20.17 8.25 21 9.32 21H14.68C15.75 21 16.64 20.17 16.7 19.1L17.5 7"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M10 11.5V16.5M14 11.5V16.5"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
          />
        </Svg>
      );
  }
}
