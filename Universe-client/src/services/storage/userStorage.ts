import AsyncStorage from "@react-native-async-storage/async-storage";

const USER_STORAGE_KEY = "universe.user";

export interface StoredUser {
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
}

export const userStorage = {
  async getUser(): Promise<StoredUser | null> {
    const raw = await AsyncStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;

    try {
      return JSON.parse(raw) as StoredUser;
    } catch {
      await AsyncStorage.removeItem(USER_STORAGE_KEY);
      return null;
    }
  },

  async setUser(user: StoredUser): Promise<void> {
    await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  },

  async patchUser(patch: Partial<StoredUser>): Promise<StoredUser | null> {
    const current = await this.getUser();
    if (!current) return null;

    const updated = { ...current, ...patch };
    await this.setUser(updated);
    return updated;
  },

  async clearUser(): Promise<void> {
    await AsyncStorage.removeItem(USER_STORAGE_KEY);
  },

  async updateCoins(coinsBalance: number): Promise<void> {
    const current = await this.getUser();
    if (!current) return;
    await this.setUser({ ...current, coinsBalance });
  },
};
