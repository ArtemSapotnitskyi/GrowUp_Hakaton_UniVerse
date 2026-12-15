import React, { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import HeaderBar from "@/components/ui/HeaderBar/HeaderBar";
import { useNotification } from "@/components/ui/NotificationBanner/NotificationContext";
import { authService } from "@/services/auth.service";
import { userStorage } from "@/services/storage/userStorage";
import { useUserCoins } from "@/shared/hooks/useUserCoins";
import ProfileMenuRow from "../components/ProfileMenuRow";
import { ProfileAvatarPlaceholder } from "../components/ProfileIcons";
import NotificationsModal from "../components/NotificationsModal";
import { PROFILE_MENU_SECTIONS } from "../data/profileConfig";
import { ProfileActionId, ProfileUser } from "../types/index";

interface RawUserProfile {
  fullName?: string | null;
  nickname?: string | null;
  login?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
  faculty?: string | null;
  groupCode?: string | null;
  studyYear?: number | null;
  coinsBalance?: number | null;
}

const COMING_SOON_ACTIONS: Record<
  "privacy" | "report_problem" | "help_faq" | "delete_account",
  { title: string; message: string }
> = {
  privacy: {
    title: "Privacy & data coming soon",
    message: "Privacy settings will be available in an upcoming update.",
  },
  report_problem: {
    title: "Problem reporting coming soon",
    message: "In-app issue reporting will arrive in an upcoming update.",
  },
  help_faq: {
    title: "Help & FAQ coming soon",
    message: "The help center and FAQ are currently in development.",
  },
  delete_account: {
    title: "Account deletion coming soon",
    message: "Self-service account deletion will be added in a future update.",
  },
};

function mapToProfileUser(data: RawUserProfile): ProfileUser {
  const fullName =
    data.fullName?.trim() ||
    data.nickname?.trim() ||
    data.login?.trim() ||
    "Student";

  const academicParts = [
    data.faculty?.trim(),
    data.studyYear ? `Year ${data.studyYear}` : null,
  ].filter(Boolean);

  const subtitle =
    academicParts.length > 0
      ? academicParts.join(" · ")
      : data.email?.trim() || undefined;

  const meta = data.groupCode?.trim()
    ? `Group: ${data.groupCode.trim()}`
    : data.login?.trim()
      ? `ID: ${data.login.trim()}`
      : undefined;

  return {
    fullName,
    subtitle,
    meta,
    avatarUrl: data.avatarUrl ?? null,
  };
}

export default function ProfileScreen() {
  const router = useRouter();
  const { showNotification } = useNotification();
  const { coins, setCoins } = useUserCoins();
  const isLoggingOutRef = useRef(false);
  const [isNotificationsVisible, setIsNotificationsVisible] = useState(false);
  const [user, setUser] = useState<ProfileUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadProfile = useCallback(
    async (isManualRefresh = false) => {
      if (isManualRefresh) {
        setIsRefreshing(true);
      }

      try {
        if (!isManualRefresh) {
          const cached = await userStorage.getUser();
          if (cached) {
            setUser(mapToProfileUser(cached));
            if (typeof cached.coinsBalance === "number") {
              setCoins(cached.coinsBalance);
            }
            setIsLoading(false);
          }
        }

        const fresh = await authService.getMe();
        setUser(mapToProfileUser(fresh));

        if (typeof fresh.coinsBalance === "number") {
          setCoins(fresh.coinsBalance);
          await userStorage.updateCoins(fresh.coinsBalance);
        }
      } catch (error) {
        console.warn("Failed to refresh profile:", error);
        if (isManualRefresh) {
          showNotification({
            title: "Could not refresh profile",
            message: "Check your connection and try again.",
            variant: "error",
          });
        }
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [setCoins, showNotification],
  );

  useFocusEffect(
    useCallback(() => {
      void loadProfile(false);
    }, [loadProfile]),
  );

  const performLogout = async () => {
    if (isLoggingOutRef.current) return;
    isLoggingOutRef.current = true;

    try {
      await authService.logout();
      if (router.canDismiss()) {
        router.dismissAll();
      }
      router.replace("/(auth)/login");
    } catch {
      showNotification({
        title: "Log out failed",
        message: "Please try again.",
        variant: "error",
      });
    } finally {
      isLoggingOutRef.current = false;
    }
  };

  const handleMenuAction = (actionId: ProfileActionId) => {
    switch (actionId) {
      case "log_out":
        Alert.alert(
          "Log out",
          "Are you sure you want to log out of your account?",
          [
            { text: "Cancel", style: "cancel" },
            {
              text: "Log out",
              style: "destructive",
              onPress: () => {
                void performLogout();
              },
            },
          ],
        );
        break;
      case "notifications":
        setIsNotificationsVisible(true);
        break;
      case "privacy":
      case "report_problem":
      case "help_faq":
      case "delete_account": {
        const notice = COMING_SOON_ACTIONS[actionId];
        showNotification({
          title: notice.title,
          message: notice.message,
          variant: "warning",
        });
        break;
      }
    }
  };

  return (
    <View style={styles.root}>
      <HeaderBar title="My Profile" coins={coins} showProfileButton={false} />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void loadProfile(true)}
            tintColor="#003C7D"
          />
        }
      >
        <View style={styles.userInfo}>
          <View style={styles.avatarContainer}>
            {user?.avatarUrl ? (
              <Image source={{ uri: user.avatarUrl }} style={styles.avatar} />
            ) : (
              <ProfileAvatarPlaceholder />
            )}
          </View>

          {isLoading && !user ? (
            <ActivityIndicator color="#003C7D" style={styles.loader} />
          ) : (
            <View style={styles.userTextInfo}>
              <Text style={styles.fullName}>{user?.fullName ?? "Student"}</Text>
              {user?.subtitle ? (
                <Text style={styles.program}>{user.subtitle}</Text>
              ) : null}
              {user?.meta ? (
                <Text style={styles.studentId}>{user.meta}</Text>
              ) : null}
            </View>
          )}
        </View>

        {PROFILE_MENU_SECTIONS.map((section) => (
          <View key={section.id} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View>
              {section.items.map((item) => (
                <ProfileMenuRow
                  key={item.id}
                  item={item}
                  onPress={handleMenuAction}
                />
              ))}
            </View>
          </View>
        ))}
      </ScrollView>

      <NotificationsModal
        visible={isNotificationsVisible}
        onClose={() => setIsNotificationsVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#F6F5F0",
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 32,
    gap: 28,
  },
  userInfo: {
    alignItems: "center",
    gap: 14,
  },
  avatarContainer: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: "#EFECE6",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatar: {
    width: "100%",
    height: "100%",
  },
  loader: {
    marginVertical: 12,
  },
  userTextInfo: {
    alignItems: "center",
    gap: 4,
  },
  fullName: {
    fontFamily: "Onest_800ExtraBold",
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.4,
    color: "#17161A",
    textAlign: "center",
  },
  program: {
    fontFamily: "Onest_400Regular",
    fontSize: 15,
    lineHeight: 20,
    color: "#5F5A55",
    textAlign: "center",
  },
  studentId: {
    fontFamily: "Onest_400Regular",
    fontSize: 14,
    lineHeight: 18,
    color: "#736D66",
    textAlign: "center",
  },
  section: {
    gap: 4,
  },
  sectionTitle: {
    fontFamily: "Onest_700Bold",
    fontSize: 19,
    color: "#17161A",
    marginBottom: 4,
  },
});
