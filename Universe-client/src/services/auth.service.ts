
import { api } from "./api";
import { saveTokens } from "./token.service";

export type UserProfile = {
  id: string;
  login: string;
  email: string;
  fullName: string;
  nickname: string;
  avatarUrl: string | null;
  role: string;
  universityId: string | null;
  faculty: string | null;
  groupCode: string | null;
  studyYear: number | null;
  coinsBalance: number;
  totalCoinsEarned: number;
  isLeaderboardJoined: boolean;
};

export type AuthResponse = {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: string;
  user: UserProfile;
};

export type LoginRequest = {
  login: string;
  password: string;
  universityId?: string | null;
};

export async function login(
  credentials: LoginRequest
): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>(
    "/auth/login",
    credentials
  );

  await saveTokens(
    response.data.accessToken,
    response.data.refreshToken
  );

  return response.data;
}

export async function getCurrentUser(): Promise<UserProfile> {
  const response = await api.get<UserProfile>("/auth/me");

  return response.data;
}

export async function refreshToken(
  token: string
): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>(
    "/auth/refresh",
    { refreshToken: token }
  );

  await saveTokens(
    response.data.accessToken,
    response.data.refreshToken
  );

  return response.data;
}

export async function logout(token: string): Promise<void> {
  try {
    await api.post("/auth/logout", {
      refreshToken: token,
    });
  } finally {
    const { clearTokens } = await import("./token.service");
    await clearTokens();
  }
}
