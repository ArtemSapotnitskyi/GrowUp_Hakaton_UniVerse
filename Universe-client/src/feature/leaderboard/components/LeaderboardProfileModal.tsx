import React, { useEffect, useState } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
} from "react-native";
import Svg, { Path } from "react-native-svg";
import { DefaultAvatarId, PublicLeaderboardProfile } from "../types/index";
import { DEFAULT_AVATARS } from "../data/defaultAvatars";
import { CloseIcon, UserAvatar } from "./LeaderboardShared";

const CheckIcon = () => (
  <Svg width={11} height={11} viewBox="0 0 14 14" fill="none">
    <Path
      d="M2.5 7.5L5.5 10.5L11.5 3.5"
      stroke="#FFFFFF"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

interface LeaderboardProfileModalProps {
  visible: boolean;
  mode: "create" | "edit";
  initialProfile?: PublicLeaderboardProfile | null;
  onSubmit: (profile: PublicLeaderboardProfile) => void;
  onCancel: () => void;
}

const MIN_LENGTH = 3;
const MAX_LENGTH = 20;

function validateUserName(raw: string): string | null {
  const value = raw.trim();
  if (value.length < MIN_LENGTH) {
    return `Minimum ${MIN_LENGTH} characters`;
  }
  if (value.length > MAX_LENGTH) {
    return `Maximum ${MAX_LENGTH} characters`;
  }
  if (/\s/.test(value)) {
    return "Spaces are not allowed";
  }
  return null;
}

export default function LeaderboardProfileModal({
  visible,
  mode,
  initialProfile,
  onSubmit,
  onCancel,
}: LeaderboardProfileModalProps) {
  const [selectedAvatar, setSelectedAvatar] = useState<string>(
    initialProfile?.avatarUrl ?? DEFAULT_AVATARS[0].id,
  );
  const [userName, setUserName] = useState<string>(
    initialProfile?.userName ?? "",
  );
  const [touched, setTouched] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);

  useEffect(() => {
    if (visible) {
      setSelectedAvatar(initialProfile?.avatarUrl ?? DEFAULT_AVATARS[0].id);
      setUserName(initialProfile?.userName ?? "");
      setTouched(false);
      setIsInputFocused(false);
    }
  }, [visible, initialProfile]);

  const trimmedName = userName.trim();
  const error = validateUserName(userName);
  const canSubmit = error === null;
  const isCreate = mode === "create";
  const hasName = trimmedName.length > 0;

  const selectedPreset = DEFAULT_AVATARS.find(
    (item) => item.id === selectedAvatar,
  );

  const handleSave = () => {
    setTouched(true);
    if (!canSubmit) return;

    onSubmit({
      userName: trimmedName,
      avatarUrl: selectedAvatar,
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.backdrop}
      >
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <View style={styles.headerTextWrap}>
              <Text style={styles.title}>
                {isCreate ? "Join Leaderboard" : "Edit Public Profile"}
              </Text>
              <Text style={styles.subtitle}>
                Your real name stays private in campus rankings
              </Text>
            </View>

            <Pressable
              onPress={onCancel}
              accessibilityRole="button"
              accessibilityLabel="Close"
              style={({ pressed }) => [
                styles.closeBtn,
                pressed && styles.pressed,
              ]}
            >
              <CloseIcon color="#17161A" />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.body}
          >
            <View style={styles.previewCard}>
              <UserAvatar
                avatarUrl={selectedAvatar}
                userName={trimmedName || "You"}
                size={54}
                borderColor="#FFFFFF"
                borderWidth={2.5}
              />

              <View style={styles.previewInfo}>
                <Text
                  style={[
                    styles.previewName,
                    !hasName && styles.previewNamePlaceholder,
                  ]}
                  numberOfLines={1}
                >
                  {hasName ? trimmedName : "Your nickname"}
                </Text>
                <Text style={styles.previewSubtext} numberOfLines={1}>
                  Public preview
                </Text>
              </View>

              <View style={styles.youPill}>
                <Text style={styles.youPillText}>You</Text>
              </View>
            </View>

            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionLabel}>Choose an avatar</Text>
                {selectedPreset && (
                  <Text style={styles.sectionMeta}>{selectedPreset.label}</Text>
                )}
              </View>

              <View style={styles.avatarTray}>
                {DEFAULT_AVATARS.map((preset) => {
                  const isSelected = selectedAvatar === preset.id;
                  return (
                    <View key={preset.id} style={styles.avatarCell}>
                      <Pressable
                        onPress={() =>
                          setSelectedAvatar(preset.id as DefaultAvatarId)
                        }
                        accessibilityRole="button"
                        accessibilityState={{ selected: isSelected }}
                        accessibilityLabel={`Avatar ${preset.label}`}
                        style={({ pressed }) => [
                          styles.avatarBtn,
                          pressed && styles.pressed,
                        ]}
                      >
                        <UserAvatar
                          avatarUrl={preset.id}
                          userName={preset.label}
                          size={62}
                          borderColor={isSelected ? "#8A1C33" : "transparent"}
                          borderWidth={isSelected ? 2.5 : 0}
                        />

                        {isSelected && (
                          <View style={styles.checkBadge}>
                            <CheckIcon />
                          </View>
                        )}
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            </View>

            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionLabel}>Username</Text>
                <Text style={styles.sectionMeta}>
                  {trimmedName.length}/{MAX_LENGTH}
                </Text>
              </View>

              <View
                style={[
                  styles.inputWrap,
                  isInputFocused && styles.inputFocusedBorder,
                  touched && error ? styles.inputErrorBorder : null,
                ]}
              >
                <TextInput
                  value={userName}
                  onChangeText={(text) => {
                    setUserName(text);
                    if (!touched) setTouched(true);
                  }}
                  onFocus={() => setIsInputFocused(true)}
                  onBlur={() => setIsInputFocused(false)}
                  placeholder="e.g. night_fox"
                  placeholderTextColor="#8B857D"
                  autoCapitalize="none"
                  autoCorrect={false}
                  maxLength={MAX_LENGTH}
                  returnKeyType="done"
                  onSubmitEditing={handleSave}
                  style={styles.input}
                />
              </View>

              {touched && error ? (
                <Text style={styles.errorText}>{error}</Text>
              ) : null}
            </View>
          </ScrollView>

          <View style={styles.divider} />

          <View style={styles.actions}>
            <Pressable
              onPress={onCancel}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.secondaryBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.secondaryBtnText}>
                {isCreate ? "Not now" : "Cancel"}
              </Text>
            </Pressable>

            <Pressable
              onPress={handleSave}
              disabled={!canSubmit}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.primaryBtn,
                !canSubmit && styles.primaryBtnDisabled,
                pressed && canSubmit && styles.pressed,
              ]}
            >
              <Text style={styles.primaryBtnText}>
                {isCreate ? "Join Leaderboard" : "Save changes"}
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(23, 22, 26, 0.48)",
    justifyContent: "center",
    paddingHorizontal: 18,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 28,
    padding: 20,
    maxHeight: "88%",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 16,
  },
  headerTextWrap: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontFamily: "Onest_800ExtraBold",
    fontSize: 22,
    lineHeight: 27,
    color: "#17161A",
    letterSpacing: -0.4,
  },
  subtitle: {
    fontFamily: "Onest_400Regular",
    fontSize: 13.5,
    lineHeight: 18,
    color: "#5F5A55",
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#EFECE6",
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    gap: 18,
    paddingBottom: 4,
  },
  previewCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F4F2EE",
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 12,
  },
  previewInfo: {
    flex: 1,
    gap: 2,
  },
  previewName: {
    fontFamily: "Onest_700Bold",
    fontSize: 17,
    lineHeight: 22,
    color: "#17161A",
    letterSpacing: -0.2,
  },
  previewNamePlaceholder: {
    color: "#8B857D",
  },
  previewSubtext: {
    fontFamily: "Onest_400Regular",
    fontSize: 13,
    lineHeight: 17,
    color: "#5F5A55",
  },
  youPill: {
    backgroundColor: "#D0E5FB",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  youPillText: {
    fontFamily: "Onest_700Bold",
    fontSize: 12.5,
    color: "#003C7D",
  },
  section: {
    gap: 10,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionLabel: {
    fontFamily: "Onest_700Bold",
    fontSize: 15,
    color: "#17161A",
  },
  sectionMeta: {
    fontFamily: "Onest_400Regular",
    fontSize: 12.5,
    color: "#736D66",
    fontVariant: ["tabular-nums"],
  },
  avatarTray: {
    flexDirection: "row",
    flexWrap: "wrap",
    backgroundColor: "#F4F2EE",
    borderRadius: 22,
    paddingVertical: 14,
    paddingHorizontal: 8,
    rowGap: 14,
  },
  avatarCell: {
    width: "25%",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarBtn: {
    width: 62,
    height: 62,
    borderRadius: 31,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  checkBadge: {
    position: "absolute",
    right: -5,
    bottom: -5,
    width: 28,
    height: 28,
    borderRadius: 9,
    backgroundColor: "#8A1C33",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EFECE6",
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: "transparent",
    paddingHorizontal: 16,
    height: 52,
  },
  inputFocusedBorder: {
    backgroundColor: "#F6F5F0",
    borderColor: "#003C7D",
  },
  inputErrorBorder: {
    borderColor: "#C62828",
  },
  input: {
    flex: 1,
    fontFamily: "Onest_600SemiBold",
    fontSize: 15.5,
    color: "#17161A",
  },
  errorText: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 12.5,
    color: "#C62828",
    marginTop: -2,
  },
  divider: {
    height: 1,
    backgroundColor: "#EAE7E0",
    marginTop: 18,
    marginBottom: 14,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
  },
  secondaryBtn: {
    paddingHorizontal: 20,
    height: 48,
    borderRadius: 15,
    backgroundColor: "#EFECE6",
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryBtnText: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 15,
    color: "#17161A",
  },
  primaryBtn: {
    flex: 1,
    height: 48,
    borderRadius: 15,
    backgroundColor: "#8A1C33",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnDisabled: {
    opacity: 0.45,
  },
  primaryBtnText: {
    fontFamily: "Onest_700Bold",
    fontSize: 15,
    color: "#FFFFFF",
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.97 }],
  },
});
