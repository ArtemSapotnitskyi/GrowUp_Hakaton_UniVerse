import { useCallback, useEffect, useState } from "react";
import { AppState, AppStateStatus } from "react-native";
import { useFocusEffect } from "expo-router";

interface ActiveScreenClock {
  now: Date;
  isScreenActive: boolean;
}

export function useActiveScreenClock(enabled = true): ActiveScreenClock {
  const [isFocused, setIsFocused] = useState(false);
  const [isAppActive, setIsAppActive] = useState(
    AppState.currentState === "active",
  );
  const [now, setNow] = useState<Date>(() => new Date());

  useFocusEffect(
    useCallback(() => {
      setIsFocused(true);
      setNow(new Date());

      return () => {
        setIsFocused(false);
      };
    }, []),
  );

  useEffect(() => {
    const subscription = AppState.addEventListener(
      "change",
      (nextState: AppStateStatus) => {
        const active = nextState === "active";
        setIsAppActive(active);
        if (active) {
          setNow(new Date());
        }
      },
    );

    return () => subscription.remove();
  }, []);

  const isScreenActive = enabled && isFocused && isAppActive;

  useEffect(() => {
    if (!isScreenActive) return;

    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const scheduleNextMinuteTick = () => {
      const current = new Date();
      const msUntilNextMinute =
        (60 - current.getSeconds()) * 1000 - current.getMilliseconds() + 50;

      timeoutId = setTimeout(
        () => {
          setNow(new Date());
          scheduleNextMinuteTick();
        },
        Math.max(200, msUntilNextMinute),
      );
    };

    setNow(new Date());
    scheduleNextMinuteTick();

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [isScreenActive]);

  return { now, isScreenActive };
}
