import axios from "axios";
import { apiClient } from "./apiClient";
import { scheduleStorage } from "./storage/scheduleStorage";
import { tokenStorage } from "./storage/tokenStorage";
import { StoredUser, userStorage } from "./storage/userStorage";

export type UserProfile = StoredUser;

export interface LoginPayload {
  login: string;
  password: string;
  universityId?: string | null;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: string;
  user: UserProfile;
}

export function getAuthErrorMessage(error: unknown): string {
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

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>("/auth/login", {
      login: payload.login.trim(),
      password: payload.password,
      universityId: payload.universityId ?? null,
    });

    await Promise.all([
      tokenStorage.setTokens({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
      }),
      userStorage.setUser(data.user),
    ]);

    return data;
  },

  async refresh(): Promise<AuthResponse | null> {
    const refreshToken = await tokenStorage.getRefreshToken();
    if (!refreshToken) return null;

    const { data } = await apiClient.post<AuthResponse>("/auth/refresh", {
      refreshToken,
    });

    await Promise.all([
      tokenStorage.setTokens({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
      }),
      userStorage.setUser(data.user),
    ]);

    return data;
  },

  async getMe(): Promise<UserProfile> {
    const { data } = await apiClient.get<UserProfile>("/auth/me");
    await userStorage.setUser(data);
    return data;
  },

  async logout(): Promise<void> {
    const refreshToken = await tokenStorage.getRefreshToken();

    try {
      if (refreshToken) {
        await apiClient.post("/auth/logout", { refreshToken });
      }
    } catch {
      // Clear local session even if token is already revoked or device is offline
    } finally {
      await Promise.all([
        tokenStorage.clearTokens(),
        userStorage.clearUser(),
        scheduleStorage.clear(),
      ]);
    }
  },

  async restoreSession(): Promise<UserProfile | null> {
    const tokens = await tokenStorage.getTokens();
    if (!tokens) return null;

    try {
      return await this.getMe();
    } catch {
      // If offline, fall back to cached user; if 401 refresh failed, apiClient already cleared storage
      return userStorage.getUser();
    }
  },
};
