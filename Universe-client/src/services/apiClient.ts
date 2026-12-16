
import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { tokenStorage } from "./storage/tokenStorage";
import { StoredUser, userStorage } from "./storage/userStorage";

// API addresses
const API_URLS = {
  // Android Emulator
  emulator: "http://10.0.2.2:5000/api",

  // Physical phone - Expo Go
  expoGo: "http://192.168.137.1:5000/api",

  // Local computer
  local: "http://localhost:5000/api",
};

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ?? API_URLS.expoGo;

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10_000,
  headers: {
    "Content-Type": "application/json",
  },
});

type UnauthorizedHandler = () => void;
let onUnauthorized: UnauthorizedHandler | null = null;

export function setUnauthorizedHandler(handler: UnauthorizedHandler | null) {
  onUnauthorized = handler;
}

apiClient.interceptors.request.use(async (config) => {
  const token = await tokenStorage.getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

interface RetryableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = await tokenStorage.getRefreshToken();
  if (!refreshToken) return null;

  try {
    const { data } = await axios.post<{
      accessToken: string;
      refreshToken: string;
      accessTokenExpiresAt: string;
      user: StoredUser;
    }>(`${API_BASE_URL}/auth/refresh`, { refreshToken });

    await Promise.all([
      tokenStorage.setTokens({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
      }),
      userStorage.setUser(data.user),
    ]);

    return data.accessToken;
  } catch {
    await Promise.all([tokenStorage.clearTokens(), userStorage.clearUser()]);
    onUnauthorized?.();
    return null;
  }
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableConfig | undefined;

    const isAuthEndpoint =
      originalRequest?.url?.includes("/auth/login") ||
      originalRequest?.url?.includes("/auth/refresh");

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthEndpoint
    ) {
      originalRequest._retry = true;

      if (!refreshPromise) {
        refreshPromise = refreshAccessToken().finally(() => {
          refreshPromise = null;
        });
      }

      const newAccessToken = await refreshPromise;
      if (newAccessToken) {
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return apiClient(originalRequest);
      }
    }

    return Promise.reject(error);
  },
);
