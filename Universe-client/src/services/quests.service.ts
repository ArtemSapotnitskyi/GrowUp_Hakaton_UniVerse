import axios from "axios";
import { apiClient } from "./apiClient";
import { userStorage } from "./storage/userStorage";
import {
  QuestActionType,
  QuestCategory,
  QuestItem,
} from "@/feature/quest/types";

interface QuestStepDto {
  id: string;
  order: number;
  label: string;
  locationHint: string;
  qrCode?: string | null;
  completed: boolean;
}

interface QuestDto {
  id: string;
  title: string;
  description: string;
  category: string;
  actionType: string;
  actionLabel: string;
  rewardCoins: number;
  deadlineLabel: string;
  locationLabel: string;
  isFeatured: boolean;
  claimed: boolean;
  completedSteps: number;
  totalSteps: number;
  steps: QuestStepDto[];
}

interface QuestsListDto {
  coinsBalance: number;
  activeCount: number;
  completedCount: number;
  items: QuestDto[];
}

interface ClaimQuestRewardDto {
  quest: QuestDto;
  rewardCoins: number;
  newCoinsBalance: number;
}

function mapCategory(category: string): QuestCategory {
  const normalized = category.toLowerCase();
  if (normalized === "library") return "library";
  if (normalized === "social") return "social";
  if (normalized === "academic" || normalized === "study") return "study";
  return "campus";
}

function mapActionType(actionType: string): QuestActionType {
  return actionType.toLowerCase() === "qr" ? "qr" : "checkin";
}

function mapQuestDto(dto: QuestDto): QuestItem {
  return {
    id: dto.id,
    title: dto.title,
    description: dto.description,
    category: mapCategory(dto.category),
    actionType: mapActionType(dto.actionType),
    actionLabel: dto.actionLabel,
    rewardCoins: dto.rewardCoins,
    deadlineLabel: dto.deadlineLabel,
    locationLabel: dto.locationLabel,
    featured: dto.isFeatured,
    isDaily: dto.deadlineLabel.toLowerCase().includes("daily"),
    claimed: dto.claimed,
    steps: [...dto.steps]
      .sort((a, b) => a.order - b.order)
      .map((s) => ({
        id: s.id,
        label: s.label,
        locationHint: s.locationHint,
        qrCode: s.qrCode ?? null,
        completed: s.completed,
      })),
  };
}

export function getQuestErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    if (error.response?.data?.message) {
      return error.response.data.message;
    }
    if (!error.response) {
      return "Cannot reach server. Check your connection.";
    }
  }
  return "Something went wrong. Please try again.";
}

export const questsService = {
  async getAll(category?: string): Promise<{
    coinsBalance: number;
    activeCount: number;
    completedCount: number;
    items: QuestItem[];
  }> {
    const { data } = await apiClient.get<QuestsListDto>("/quests", {
      params: category && category !== "all" ? { category } : undefined,
    });

    await userStorage.patchUser({ coinsBalance: data.coinsBalance });

    return {
      coinsBalance: data.coinsBalance,
      activeCount: data.activeCount,
      completedCount: data.completedCount,
      items: data.items.map(mapQuestDto),
    };
  },

  async getFeatured(): Promise<QuestItem | null> {
    const response = await apiClient.get<QuestDto>("/quests/featured");

    if (response.status === 204 || !response.data) {
      return null;
    }

    return mapQuestDto(response.data);
  },

  async completeStep(
    questId: string,
    payload?: { stepId?: string; qrCode?: string },
  ): Promise<QuestItem> {
    const { data } = await apiClient.post<QuestDto>(
      `/quests/${questId}/steps/complete`,
      payload ?? {},
    );

    return mapQuestDto(data);
  },

  async claimReward(questId: string): Promise<{
    quest: QuestItem;
    rewardCoins: number;
    newCoinsBalance: number;
  }> {
    const { data } = await apiClient.post<ClaimQuestRewardDto>(
      `/quests/${questId}/claim`,
    );

    await userStorage.patchUser({ coinsBalance: data.newCoinsBalance });

    return {
      quest: mapQuestDto(data.quest),
      rewardCoins: data.rewardCoins,
      newCoinsBalance: data.newCoinsBalance,
    };
  },
};
