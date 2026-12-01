import { DefaultAvatarId, DefaultAvatarPreset } from "../types/index";

export const DEFAULT_AVATARS: DefaultAvatarPreset[] = [
  { id: "preset:cat", label: "Cat", bg: "#FCE7D6", accent: "#C75B12" },
  { id: "preset:owl", label: "Owl", bg: "#DCEBFF", accent: "#003C7D" },
  { id: "preset:fox", label: "Fox", bg: "#FBE2E6", accent: "#8A1C33" },
  { id: "preset:bear", label: "Bear", bg: "#EAE3D5", accent: "#6B4E2E" },
  { id: "preset:alien", label: "Alien", bg: "#DCF4E4", accent: "#1E6F43" },
  { id: "preset:ghost", label: "Ghost", bg: "#EAE6FA", accent: "#4E3A9B" },
  { id: "preset:planet", label: "Planet", bg: "#DDF2F4", accent: "#136B78" },
  { id: "preset:spark", label: "Spark", bg: "#FBF0D4", accent: "#A36B00" },
];

export function findDefaultAvatar(
  avatarUrl?: string,
): DefaultAvatarPreset | undefined {
  if (!avatarUrl) return undefined;
  return DEFAULT_AVATARS.find(
    (item) => item.id === (avatarUrl as DefaultAvatarId),
  );
}
