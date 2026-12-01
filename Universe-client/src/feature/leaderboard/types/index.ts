export interface LeaderboardEntry {
  id: string;
  rank: number;
  userName: string;
  coins: string;
  avatarUrl?: string;
  isCurrentUser?: boolean;
}

export interface PublicLeaderboardProfile {
  userName: string;
  avatarUrl: string;
}

export type DefaultAvatarId =
  | "preset:cat"
  | "preset:owl"
  | "preset:fox"
  | "preset:bear"
  | "preset:alien"
  | "preset:ghost"
  | "preset:planet"
  | "preset:spark";

export interface DefaultAvatarPreset {
  id: DefaultAvatarId;
  label: string;
  bg: string;
  accent: string;
}
