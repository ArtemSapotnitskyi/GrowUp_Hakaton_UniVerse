import axios from "axios";
import { apiClient } from "./apiClient";

export interface PublicLeaderboardProfileDto {
  userName: string;
  avatarUrl: string;
  isHidden: boolean;
}

export interface LeaderboardEntryDto {
  rank: number;
  userId: string;
  userName: string;
  avatarUrl: string;
  coins: number;
  isCurrentUser: boolean;
}

export interface LeaderboardData {
  seasonLabel: string;
  seasonEndsAt: string;
  totalParticipants: number;
  hasJoined: boolean;
  currentUserProfile: PublicLeaderboardProfileDto | null;
  currentUserEntry: LeaderboardEntryDto | null;
  topThree: LeaderboardEntryDto[];
  entries: LeaderboardEntryDto[];
}

export interface LeaderboardPreviewItemDto {
  rank: number;
  userName: string;
  avatarUrl: string;
  coins: number;
}

export interface LeaderboardPreviewData {
  hasJoined: boolean;
  totalParticipants: number;
  leaderCoins: number;
  currentUserRank: number | null;
  topThree: LeaderboardPreviewItemDto[];
}

export interface UpsertLeaderboardProfilePayload {
  userName: string;
  avatarUrl: string;
}

export function getLeaderboardErrorMessage(error: unknown): string {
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

export const leaderboardService = {
  async getLeaderboard(limit = 50): Promise<LeaderboardData> {
    const { data } = await apiClient.get<LeaderboardData>("/leaderboard", {
      params: { limit },
    });
    return data;
  },

  async getPreview(): Promise<LeaderboardPreviewData> {
    const { data } = await apiClient.get<LeaderboardPreviewData>(
      "/leaderboard/preview",
    );
    return data;
  },

  async join(
    payload: UpsertLeaderboardProfilePayload,
  ): Promise<PublicLeaderboardProfileDto> {
    const { data } = await apiClient.post<PublicLeaderboardProfileDto>(
      "/leaderboard/join",
      {
        userName: payload.userName.trim(),
        avatarUrl: payload.avatarUrl.trim(),
      },
    );
    return data;
  },

  async updateProfile(
    payload: UpsertLeaderboardProfilePayload,
  ): Promise<PublicLeaderboardProfileDto> {
    const { data } = await apiClient.put<PublicLeaderboardProfileDto>(
      "/leaderboard/profile",
      {
        userName: payload.userName.trim(),
        avatarUrl: payload.avatarUrl.trim(),
      },
    );
    return data;
  },

  async setVisibility(isHidden: boolean): Promise<PublicLeaderboardProfileDto> {
    const { data } = await apiClient.patch<PublicLeaderboardProfileDto>(
      "/leaderboard/visibility",
      { isHidden },
    );
    return data;
  },
};
