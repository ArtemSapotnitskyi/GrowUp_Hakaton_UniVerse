import React from "react";
import Svg, { Circle, Path, Ellipse } from "react-native-svg";
import { DefaultAvatarId } from "../types/index";

interface PresetAvatarSvgProps {
  id: DefaultAvatarId;
  color: string;
  size: number;
}

export default function PresetAvatarSvg({
  id,
  color,
  size,
}: PresetAvatarSvgProps) {
  const iconSize = Math.round(size * 0.68);

  switch (id) {
    case "preset:cat":
      return (
        <Svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
          <Path
            d="M4.5 11.5V5.5L8.5 8.5C9.6 8.15 10.78 8 12 8C13.22 8 14.4 8.15 15.5 8.5L19.5 5.5V11.5C19.5 16.2 16.4 19.5 12 19.5C7.6 19.5 4.5 16.2 4.5 11.5Z"
            stroke={color}
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <Circle cx={9.5} cy={12.5} r={1.1} fill={color} />
          <Circle cx={14.5} cy={12.5} r={1.1} fill={color} />
          <Path
            d="M10.8 15.2L12 16.2L13.2 15.2"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case "preset:owl":
      return (
        <Svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
          <Path
            d="M5 9C5 5.8 7.5 4 12 4C16.5 4 19 5.8 19 9V13.5C19 17.5 16 20 12 20C8 20 5 17.5 5 13.5V9Z"
            stroke={color}
            strokeWidth={2}
          />
          <Circle cx={9.3} cy={10.5} r={2.2} stroke={color} strokeWidth={1.8} />
          <Circle
            cx={14.7}
            cy={10.5}
            r={2.2}
            stroke={color}
            strokeWidth={1.8}
          />
          <Circle cx={9.3} cy={10.5} r={0.8} fill={color} />
          <Circle cx={14.7} cy={10.5} r={0.8} fill={color} />
          <Path
            d="M11 14L12 15.5L13 14"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case "preset:fox":
      return (
        <Svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
          <Path
            d="M4 5L9.2 8.8H14.8L20 5L18.5 13.8L12 19.5L5.5 13.8L4 5Z"
            stroke={color}
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <Circle cx={9.5} cy={12.5} r={1} fill={color} />
          <Circle cx={14.5} cy={12.5} r={1} fill={color} />
          <Circle cx={12} cy={16} r={1.2} fill={color} />
        </Svg>
      );

    case "preset:bear":
      return (
        <Svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
          <Circle cx={6.8} cy={7.2} r={2.4} stroke={color} strokeWidth={2} />
          <Circle cx={17.2} cy={7.2} r={2.4} stroke={color} strokeWidth={2} />
          <Circle cx={12} cy={13} r={6.8} stroke={color} strokeWidth={2} />
          <Circle cx={9.7} cy={11.8} r={1} fill={color} />
          <Circle cx={14.3} cy={11.8} r={1} fill={color} />
          <Ellipse
            cx={12}
            cy={14.8}
            rx={2.2}
            ry={1.5}
            stroke={color}
            strokeWidth={1.6}
          />
        </Svg>
      );

    case "preset:alien":
      return (
        <Svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 3.5C7.3 3.5 4.5 7 4.5 11.2C4.5 15.8 8.3 20.5 12 20.5C15.7 20.5 19.5 15.8 19.5 11.2C19.5 7 16.7 3.5 12 3.5Z"
            stroke={color}
            strokeWidth={2}
          />
          <Path
            d="M7.8 11.2C8.3 10 9.8 10 10.5 11.5C9.5 12.6 8.1 12.4 7.8 11.2Z"
            fill={color}
          />
          <Path
            d="M16.2 11.2C15.7 10 14.2 10 13.5 11.5C14.5 12.6 15.9 12.4 16.2 11.2Z"
            fill={color}
          />
          <Path
            d="M10.3 16C11.3 16.7 12.7 16.7 13.7 16"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
          />
        </Svg>
      );

    case "preset:ghost":
      return (
        <Svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
          <Path
            d="M5.5 11C5.5 7.1 8.4 4 12 4C15.6 4 18.5 7.1 18.5 11V19.5L16 17.5L13.5 19.5L12 18L10.5 19.5L8 17.5L5.5 19.5V11Z"
            stroke={color}
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <Circle cx={9.8} cy={11} r={1.1} fill={color} />
          <Circle cx={14.2} cy={11} r={1.1} fill={color} />
        </Svg>
      );

    case "preset:planet":
      return (
        <Svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
          <Circle cx={12} cy={12} r={5.5} stroke={color} strokeWidth={2} />
          <Path
            d="M3.5 15.2C2.3 13.6 5.2 10.6 10.2 8.7C15.2 6.8 19.9 6.7 20.8 8.4C21.7 10.1 18.7 13.1 13.7 15C8.7 16.9 4.4 16.8 3.5 15.2Z"
            stroke={color}
            strokeWidth={1.8}
          />
        </Svg>
      );

    case "preset:spark":
      return (
        <Svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 3L14.3 9.7L21 12L14.3 14.3L12 21L9.7 14.3L3 12L9.7 9.7L12 3Z"
            stroke={color}
            strokeWidth={2}
            strokeLinejoin="round"
          />
        </Svg>
      );
  }
}
