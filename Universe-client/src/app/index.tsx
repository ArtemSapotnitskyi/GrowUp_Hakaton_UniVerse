import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { Redirect } from "expo-router";
import { authService } from "@/services/auth.service";

export default function AppEntry() {
  const [isReady, setIsReady] = useState(false);
  const [isAuth, setIsAuth] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function bootstrap() {
      try {
        const user = await authService.restoreSession();
        if (isMounted) {
          setIsAuth(Boolean(user));
        }
      } finally {
        if (isMounted) {
          setIsReady(true);
        }
      }
    }

    bootstrap();
    return () => {
      isMounted = false;
    };
  }, []);

  if (!isReady) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#F4F2EE",
        }}
      >
        <ActivityIndicator size="large" color="#003C7D" />
      </View>
    );
  }

  if (isAuth) {
    return <Redirect href="/home" />;
  }

  return <Redirect href="/start" />;
}
