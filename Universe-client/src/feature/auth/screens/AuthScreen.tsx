import { useState } from "react";
import {
  Alert,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { useRouter } from "expo-router";
import LoginCard from "../components/LoginCard";
import Button from "@/components/ui/Button/Button";
import { login } from "@/services/auth.service";
import axios from "axios";

function getLoginErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) {
    return error instanceof Error
      ? error.message
      : "An unexpected error occurred.";
  }

  const { response, message } = error;

  if (!response) {
    return `Could not reach the API (${message}). Check that the backend is running and the phone is on the same network.`;
  }

  const { status, data } = response;

  if (status >= 500) {
    return `The API returned HTTP ${status}. Check the backend logs.`;
  }

  if (data && typeof data === "object") {
    const responseData = data as Record<string, unknown>;
    const errors = responseData.errors;

    if (errors && typeof errors === "object") {
      const messages = Object.values(errors)
        .flatMap((value) => (Array.isArray(value) ? value : [value]))
        .filter((value): value is string => typeof value === "string");

      if (messages.length > 0) {
        return messages.join(" ");
      }
    }

    if (typeof responseData.message === "string") {
      return responseData.message;
    }

    if (typeof responseData.title === "string") {
      return responseData.title;
    }
  }

  return `The API rejected the login request (HTTP ${status}).`;
}

export default function AuthScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSigningIn, setIsSigningIn] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert("Missing credentials", "Enter your email and password.");
      return;
    }

    try {
      setIsSigningIn(true);
      await login({ login: email.trim(), password });
      router.replace("/home");
    } catch (error) {
      Alert.alert(
        "Sign in failed",
        getLoginErrorMessage(error)
      );
    } finally {
      setIsSigningIn(false);
    }
  };

  return (
    <View style={styles.root}>
      <View style={styles.contentContainer}>
        <LoginCard
          email={email}
          password={password}
          onChangeEmail={setEmail}
          onChangePassword={setPassword}
          disabled={isSigningIn}
        />
        <Button
          style={styles.signIn}
          onPress={handleLogin}
          disabled={isSigningIn}
        >
          {isSigningIn ? "Signing in..." : "Sign in"}
        </Button>
      </View>
      <TouchableOpacity style={styles.footerLink}>
        <Text style={styles.footerLinkText}>
          Can't find your university? Suggest it.
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    marginHorizontal: 25,
    backgroundColor: "#F4F2EE",
    paddingBottom: 30,
  },
  contentContainer: {
    flex: 1,
  },
  signIn: {
    marginTop: 28,
  },
  footerLink: {
    alignItems: "center",
  },
  footerLinkText: {
    color: "#71717A",
    fontSize: 14,
    fontFamily: "Onest_600SemiBold",
    textDecorationLine: "underline",
    fontWeight: "500",
  },
});
