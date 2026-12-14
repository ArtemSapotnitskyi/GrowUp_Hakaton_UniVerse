import { ImageSourcePropType } from "react-native";
import { DefaultAvatarId, DefaultAvatarPreset } from "../types/index";

export interface LocalAvatarPreset extends DefaultAvatarPreset {
  source: ImageSourcePropType;
}

export const DEFAULT_AVATARS: LocalAvatarPreset[] = [
  {
    id: "preset:cat",
    label: "Milo",
    bg: "#FCE7D6",
    accent: "#C75B12",
    source: require("../../../../assets/avatars/avatar-1.png"),
  },
  {
    id: "preset:owl",
    label: "Sora",
    bg: "#DCEBFF",
    accent: "#003C7D",
    source: require("../../../../assets/avatars/avatar-2.png"),
  },
  {
    id: "preset:fox",
    label: "Cleo",
    bg: "#FBE2E6",
    accent: "#8A1C33",
    source: require("../../../../assets/avatars/avatar-3.png"),
  },
  {
    id: "preset:bear",
    label: "Theo",
    bg: "#EAE3D5",
    accent: "#6B4E2E",
    source: require("../../../../assets/avatars/avatar-4.png"),
  },
  {
    id: "preset:alien",
    label: "Luna",
    bg: "#DCF4E4",
    accent: "#1E6F43",
    source: require("../../../../assets/avatars/avatar-5.png"),
  },
  {
    id: "preset:ghost",
    label: "Juno",
    bg: "#EAE6FA",
    accent: "#4E3A9B",
    source: require("../../../../assets/avatars/avatar-6.png"),
  },
  {
    id: "preset:planet",
    label: "Koda",
    bg: "#DDF2F4",
    accent: "#136B78",
    source: require("../../../../assets/avatars/avatar-7.png"),
  },
  {
    id: "preset:spark",
    label: "Zoe",
    bg: "#FBF0D4",
    accent: "#A36B00",
    source: require("../../../../assets/avatars/avatar-8.png"),
  },
];

export function findDefaultAvatar(
  avatarUrl?: string,
): LocalAvatarPreset | undefined {
  if (!avatarUrl) return undefined;
  return DEFAULT_AVATARS.find(
    (item) => item.id === (avatarUrl as DefaultAvatarId),
  );
}
