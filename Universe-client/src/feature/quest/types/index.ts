export type QuestTab = "active" | "daily" | "completed";

export type QuestCategory = "library" | "campus" | "social" | "study";

export type QuestActionType = "qr" | "checkin";

export interface QuestStep {
  id: string;
  label: string;
  locationHint: string;
  qrCode?: string | null;
  completed: boolean;
}

export interface QuestItem {
  id: string;
  title: string;
  description: string;
  category: QuestCategory;
  actionType: QuestActionType;
  actionLabel: string;
  rewardCoins: number;
  deadlineLabel: string;
  locationLabel: string;
  featured?: boolean;
  isDaily?: boolean;
  claimed?: boolean;
  steps: QuestStep[];
}
