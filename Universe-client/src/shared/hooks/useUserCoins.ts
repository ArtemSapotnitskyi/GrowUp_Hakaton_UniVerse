import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { userStorage } from "@/services/storage/userStorage";

export function useUserCoins() {
  const [coins, setCoins] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      userStorage.getUser().then((cached) => {
        if (active && cached) {
          setCoins(cached.coinsBalance);
        }
      });

      return () => {
        active = false;
      };
    }, []),
  );

  return { coins, setCoins };
}
