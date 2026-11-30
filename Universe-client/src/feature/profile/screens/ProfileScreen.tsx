import React from "react";
import { View, Text, ScrollView, Image, StyleSheet } from "react-native";
import HeaderBar from "@/components/ui/HeaderBar/HeaderBar";
import ProfileMenuRow from "../components/ProfileMenuRow";
import { ProfileAvatarPlaceholder } from "../components/ProfileIcons";
import {
  MOCK_PROFILE_USER,
  PROFILE_MENU_SECTIONS,
} from "../data/profileConfig";
import { ProfileActionId } from "../types/index";

export default function ProfileScreen() {
  const user = MOCK_PROFILE_USER;

  const handleMenuAction = (actionId: ProfileActionId) => {
    switch (actionId) {
      case "notifications":
      case "privacy":
      case "report_problem":
      case "help_faq":
      case "log_out":
      case "delete_account":
        // There Connect modal windows
        console.log("Profile action:", actionId);
        break;
    }
  };

  return (
    <View style={styles.root}>
      <HeaderBar
        title="My Profile"
        coins={user.coins}
        showProfileButton={false}
      />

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
