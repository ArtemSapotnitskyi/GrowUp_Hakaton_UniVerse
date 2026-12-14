import { useCallback, useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import LoginCard from "../components/LoginCard";
import Button from "@/components/ui/Button/Button";
import NotificationBanner from "@/components/ui/NotificationBanner/NotificationBanner";
import { authService, getAuthErrorMessage } from "@/services/auth.service";

export default function AuthScreen() {
  const router = useRouter();

  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const dismissError = useCallback(() => {
    setError(null);
  }, []);

  const handleLogin = async () => {
    if (isLoading) return;

    const trimmedLogin = login.trim();
    if (!trimmedLogin || !password) {
      setError("Please enter your USOS login and password.");
      return;
    }

    Keyboard.dismiss();
    setError(null);
    setIsLoading(true);

    try {
      await authService.login({
        login: trimmedLogin,
        password,
      });

      router.replace("/home");
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.contentContainer}>
          <LoginCard
            login={login}
            password={password}
            onChangeLogin={(value) => {
              setLogin(value);
              if (error) setError(null);
            }}
            onChangePassword={(value) => {
              setPassword(value);
              if (error) setError(null);
            }}
          />

          <Button
            style={[styles.signIn, isLoading && styles.signInDisabled]}
            onPress={handleLogin}
          >
            {isLoading ? "Signing in..." : "Sign in"}
          </Button>
        </View>

        <TouchableOpacity style={styles.footerLink}>
          <Text style={styles.footerLinkText}>
            Can't find your university? Suggest it.
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <NotificationBanner
        visible={Boolean(error)}
        title="Unable to sign in"
        message={error}
        variant="error"
        onHide={dismissError}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#F4F2EE",
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 25,
    paddingBottom: 30,
    justifyContent: "space-between",
  },
  contentContainer: {
    flex: 1,
  },
  signIn: {
    marginTop: 28,
  },
  signInDisabled: {
    opacity: 0.65,
  },
  footerLink: {
    alignItems: "center",
    marginTop: 20,
  },
  footerLinkText: {
    color: "#71717A",
    fontSize: 14,
    fontFamily: "Onest_600SemiBold",
    textDecorationLine: "underline",
    fontWeight: "500",
  },
});
