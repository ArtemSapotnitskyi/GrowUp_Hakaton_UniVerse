import {
  AnnouncementItem,
  LeaderboardPreviewData,
  PromptSuggestion,
  QuestCardData,
} from "../types";

export const ANNOUNCEMENTS_SEED: AnnouncementItem[] = [
  {
    id: "wifi-upgrade",
    title: "Wi-Fi upgrade today from 14:00",
    subtitle: "Expect brief outages across campus",
  },
];

export const ASSISTANT_SUGGESTIONS_SEED: PromptSuggestion[] = [
  { id: "deanery", label: "Deanery application", showDocIcon: true },
  { id: "retake", label: "Exam retake rules" },
  { id: "library", label: "Library hours" },
];

export const ACTIVE_QUEST_SEED: QuestCardData = {
  id: "library-treasure-hunt",
  title: "Library Treasure Hunt",
  description: "Find and scan 3 marked books",
  rewardCoins: 5,
  completedSteps: 2,
  totalSteps: 3,
  actionLabel: "Scan book",
};

export const LEADERBOARD_PREVIEW_SEED: LeaderboardPreviewData = {
  leaderCoins: 2450,
  isJoined: false,
};
