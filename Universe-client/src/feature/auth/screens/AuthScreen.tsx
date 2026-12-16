import { useRef, useState } from "react";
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
import { useNotification } from "@/components/ui/NotificationBanner/NotificationContext";
import { authService, getAuthErrorMessage } from "@/services/auth.service";

export default function AuthScreen() {
  const router = useRouter();
  const { showNotification, hideNotification } = useNotification();
  const hasLoginErrorRef = useRef(false);

  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const showLoginError = (message: string) => {
    hasLoginErrorRef.current = true;
    showNotification({
      title: "Unable to sign in",
      message,
      variant: "error",
    });
  };

  const clearLoginError = () => {
    if (!hasLoginErrorRef.current) return;
    hasLoginErrorRef.current = false;
    hideNotification();
  };

  const handleLogin = async () => {
    if (isLoading) return;

    const trimmedLogin = login.trim();
    if (!trimmedLogin || !password) {
      showLoginError("Please enter your USOS login and password.");
      return;
    }

    Keyboard.dismiss();
    clearLoginError();
    setIsLoading(true);

    try {
      await authService.login({
        login: trimmedLogin,
        password,
      });

      router.replace("/home");
    } catch (err) {
      showLoginError(getAuthErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestUniversity = () => {
    Keyboard.dismiss();
    hasLoginErrorRef.current = false;
    showNotification({
      title: "University requests coming soon",
      message:
        "Suggesting new universities will be available in an upcoming update.",
      variant: "warning",
    });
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
              clearLoginError();
            }}
            onChangePassword={(value) => {
              setPassword(value);
              clearLoginError();
            }}
          />

          <Button
            style={[styles.signIn, isLoading && styles.signInDisabled]}
            onPress={handleLogin}
          >
            {isLoading ? "Signing in..." : "Sign in"}
          </Button>
        </View>

        <TouchableOpacity
          style={styles.footerLink}
          onPress={handleSuggestUniversity}
          activeOpacity={0.75}
        >
          <Text style={styles.footerLinkText}>
            Can't find your university? Suggest it.
          </Text>
        </TouchableOpacity>
      </ScrollView>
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
