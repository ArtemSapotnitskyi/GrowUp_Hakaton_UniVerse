import { useMemo, useState } from "react";
import { Alert } from "react-native";
import * as Location from "expo-location";
import { QuestItem } from "@/feature/quest/types";
import {
  getScheduleErrorMessage,
  scheduleService,
} from "@/services/schedule.service";
import { LessonItem } from "@/feature/schedule/types/";

interface UseLessonCheckInOptions {
  onLessonPatched: (lessonId: string, patch: Partial<LessonItem>) => void;
  onCoinsUpdated?: (newBalance: number) => void;
}

export function useLessonCheckIn({
  onLessonPatched,
  onCoinsUpdated,
}: UseLessonCheckInOptions) {
  const [checkingInLessonId, setCheckingInLessonId] = useState<string | null>(
    null,
  );
  const [scannerLesson, setScannerLesson] = useState<LessonItem | null>(null);
  const [verifiedQrCode, setVerifiedQrCode] = useState<string | null>(null);

  const verifyWithCoordinates = async (
    lesson: LessonItem,
    coords: { latitude: number; longitude: number },
  ) => {
    const res = await scheduleService.verifyLocation(lesson.id, coords);
    if (!res.verified) {
      throw new Error(res.message);
    }

    onLessonPatched(lesson.id, { geoVerified: true });
    setVerifiedQrCode(res.demoQrCode ?? null);
    setScannerLesson({ ...lesson, geoVerified: true });
  };

  const handleCheckIn = async (lesson: LessonItem) => {
    if (lesson.checkedIn || checkingInLessonId) return;

    if (lesson.geoVerified && verifiedQrCode) {
      setScannerLesson(lesson);
      return;
    }

    setCheckingInLessonId(lesson.id);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Location required",
          "Allow location access to verify that you are inside the campus building.",
        );
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      await verifyWithCoordinates(lesson, {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
    } catch (err) {
      const message =
        err instanceof Error && !("isAxiosError" in err)
          ? err.message
          : getScheduleErrorMessage(err);

      if (
        __DEV__ &&
        lesson.buildingLatitude !== undefined &&
        lesson.buildingLongitude !== undefined
      ) {
        Alert.alert("Location check", message, [
          { text: "Cancel", style: "cancel" },
          {
            text: "Simulate campus GPS",
            onPress: async () => {
              setCheckingInLessonId(lesson.id);
              try {
                await verifyWithCoordinates(lesson, {
                  latitude: lesson.buildingLatitude!,
                  longitude: lesson.buildingLongitude!,
                });
              } catch (simErr) {
                Alert.alert(
                  "Check-in unavailable",
                  getScheduleErrorMessage(simErr),
                );
              } finally {
                setCheckingInLessonId(null);
              }
            },
          },
        ]);
      } else {
        Alert.alert("Check-in unavailable", message);
      }
    } finally {
      setCheckingInLessonId(null);
    }
  };

  const handleQrScanSuccess = async (lessonId: string, code: string) => {
    setScannerLesson(null);
    if (checkingInLessonId) return;

    setCheckingInLessonId(lessonId);
    try {
      const result = await scheduleService.confirmQrCheckIn(lessonId, code);
      setVerifiedQrCode(null);
      onLessonPatched(lessonId, { geoVerified: true, checkedIn: true });
      onCoinsUpdated?.(result.newCoinsBalance);
      Alert.alert(
        "Checked in!",
        `Attendance verified. +${result.rewardCoins} coins added to your balance.`,
      );
    } catch (err) {
      Alert.alert("QR check-in failed", getScheduleErrorMessage(err));
    } finally {
      setCheckingInLessonId(null);
    }
  };

  const scannerQuest = useMemo<QuestItem | null>(() => {
    if (!scannerLesson) return null;

    return {
      id: scannerLesson.id,
      title: scannerLesson.title,
      description: `Scan the classroom QR plaque in ${scannerLesson.location}`,
      category: "study",
      actionType: "qr",
      actionLabel: "Scan QR",
      rewardCoins: scannerLesson.rewardCoins ?? 10,
      deadlineLabel: `${scannerLesson.startTime}–${scannerLesson.endTime}`,
      locationLabel: scannerLesson.location,
      steps: [
        {
          id: `${scannerLesson.id}-qr`,
          label: "Classroom QR Check-in",
          locationHint: scannerLesson.location,
          qrCode: verifiedQrCode,
          completed: false,
        },
      ],
    };
  }, [scannerLesson, verifiedQrCode]);

  return {
    checkingInLessonId,
    scannerQuest,
    handleCheckIn,
    handleQrScanSuccess,
    closeScanner: () => setScannerLesson(null),
  };
}
