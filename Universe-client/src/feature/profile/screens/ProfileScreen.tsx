import React, { useState, useRef } from "react";
import { Alert, View, Text, ScrollView, Image, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import HeaderBar from "@/components/ui/HeaderBar/HeaderBar";
import { authService } from "@/services/auth.service";
import ProfileMenuRow from "../components/ProfileMenuRow";
import { ProfileAvatarPlaceholder } from "../components/ProfileIcons";
import {
  MOCK_PROFILE_USER,
  PROFILE_MENU_SECTIONS,
} from "../data/profileConfig";
import { ProfileActionId } from "../types/index";
import { useUserCoins } from "@/shared/hooks/useUserCoins";
import NotificationsModal from "../components/NotificationsModal";

export default function ProfileScreen() {
  const router = useRouter();
  const { coins } = useUserCoins();
  const isLoggingOutRef = useRef(false);
  const [isNotificationsVisible, setIsNotificationsVisible] = useState(false);
  const user = MOCK_PROFILE_USER;

  const performLogout = async () => {
    if (isLoggingOutRef.current) return;
    isLoggingOutRef.current = true;

    try {
      await authService.logout();
      if (router.canDismiss()) {
        router.dismissAll();
      }
      router.replace("/(auth)/login");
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
      case "delete_account":
        // There Connect modal windows
        console.log("Profile action:", actionId);
        break;
    }
  };

  return (
    <View style={styles.root}>
      <HeaderBar title="My Profile" coins={coins} showProfileButton={false} />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.userInfo}>
          <View style={styles.avatarContainer}>
            {user.avatarUrl ? (
              <Image source={{ uri: user.avatarUrl }} style={styles.avatar} />
            ) : (
              <ProfileAvatarPlaceholder />
            )}
          </View>

          <View style={styles.userTextInfo}>
            <Text style={styles.fullName}>{user.fullName}</Text>
            <Text style={styles.program}>{user.program}</Text>
            <Text style={styles.studentId}>Student ID: {user.studentId}</Text>
          </View>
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
