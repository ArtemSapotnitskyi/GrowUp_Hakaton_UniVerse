export interface AnnouncementItem {
  id: string;
  title: string;
  subtitle: string;
}

export interface AnnouncementProps {
  announcement: AnnouncementItem;
  onPress?: () => void;
}

export interface PromptSuggestion {
  id: string;
  label: string;
  prompt?: string;
  showDocIcon?: boolean;
}

export interface AiAssistantCardProps {
  suggestions: PromptSuggestion[];
  onSubmit: (prompt: string) => void;
  onOpen?: (draft?: string) => void;
  placeholder?: string;
}

export interface QuestCardData {
  id: string;
  title: string;
  description: string;
  rewardCoins: number;
  completedSteps: number;
  totalSteps: number;
  progressLabel?: string;
  actionLabel: string;
  claimed?: boolean;
}

export interface LeaderboardPreviewData {
  title?: string;
  leaderCoins: number;
  isJoined?: boolean;
}

export interface QuestCardProps {
  quest: QuestCardData;
  leaderboard: LeaderboardPreviewData;
  onActionPress: (questId: string) => void;
  onQuestPress?: () => void;
  onLeaderboardPress?: () => void;
}
