import axios from "axios";
import { apiClient } from "./apiClient";
import { userStorage } from "./storage/userStorage";
import { LessonItem } from "@/feature/schedule/types";
import { scheduleStorage } from "./storage/scheduleStorage";

interface LessonDto {
  id: string;
  date: string;
  title: string;
  type: string;
  lecturer: string;
  location: string;
  startTime: string;
  endTime: string;
  accentColor: string;
  rewardCoins: number;
  buildingLatitude: number;
  buildingLongitude: number;
  allowedRadiusMeters: number;
  geoVerified: boolean;
  checkedIn: boolean;
}

export interface VerifyLocationResult {
  verified: boolean;
  distanceMeters: number;
  allowedRadiusMeters: number;
  expiresAt?: string | null;
  message: string;
  demoQrCode?: string | null;
}

export interface ConfirmCheckInResult {
  lessonId: string;
  checkedIn: boolean;
  rewardCoins: number;
  newCoinsBalance: number;
}

function mapLessonDto(dto: LessonDto): LessonItem {
  return {
    id: dto.id,
    date: dto.date,
    title: dto.title,
    type: dto.type,
    lecturer: dto.lecturer,
    location: dto.location,
    startTime: dto.startTime,
    endTime: dto.endTime,
    accentColor: dto.accentColor,
    rewardCoins: dto.rewardCoins,
    buildingLatitude: dto.buildingLatitude,
    buildingLongitude: dto.buildingLongitude,
    allowedRadiusMeters: dto.allowedRadiusMeters,
    geoVerified: dto.geoVerified,
    checkedIn: dto.checkedIn,
  };
}

export function getScheduleErrorMessage(error: unknown): string {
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

export const scheduleService = {
  async getCachedLessons(): Promise<LessonItem[]> {
    return scheduleStorage.getLessons();
  },

  async getLessons(params?: {
    from?: string;
    to?: string;
  }): Promise<LessonItem[]> {
    const { data } = await apiClient.get<LessonDto[]>("/schedule", {
      params:
        params?.from || params?.to
          ? { from: params.from, to: params.to }
          : undefined,
    });

    const mapped = data.map(mapLessonDto);

    if (!params?.from && !params?.to) {
      await scheduleStorage.saveLessons(mapped);
    }

    return mapped;
  },

  async verifyLocation(
    lessonId: string,
    coords: { latitude: number; longitude: number },
  ): Promise<VerifyLocationResult> {
    const { data } = await apiClient.post<VerifyLocationResult>(
      `/schedule/${lessonId}/checkin/verify-location`,
      coords,
    );

    if (data.verified) {
      await scheduleStorage.patchLesson(lessonId, { geoVerified: true });
    }

    return data;
  },

  async confirmQrCheckIn(
    lessonId: string,
    qrCode: string,
  ): Promise<ConfirmCheckInResult> {
    const { data } = await apiClient.post<ConfirmCheckInResult>(
      `/schedule/${lessonId}/checkin/confirm-qr`,
      { qrCode },
    );

    await Promise.all([
      userStorage.patchUser({ coinsBalance: data.newCoinsBalance }),
      scheduleStorage.patchLesson(lessonId, {
        geoVerified: true,
        checkedIn: true,
      }),
    ]);

    return data;
  },
};
