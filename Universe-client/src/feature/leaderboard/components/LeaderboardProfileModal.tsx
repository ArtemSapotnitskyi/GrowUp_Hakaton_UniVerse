import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import NotificationBanner from "@/components/ui/NotificationBanner/NotificationBanner";
import { DefaultAvatarId, PublicLeaderboardProfile } from "../types/index";
import { DEFAULT_AVATARS } from "../data/defaultAvatars";
import { CloseIcon, UserAvatar } from "./LeaderboardShared";

const ClearInputIcon = () => (
  <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
    <Path
      d="M7 7L17 17M17 7L7 17"
      stroke="#5F5A55"
      strokeWidth={2.5}
      strokeLinecap="round"
    />
  </Svg>
);

export interface LeaderboardModalError {
  id: number;
  title: string;
  message: string;
}

interface LeaderboardProfileModalProps {
  visible: boolean;
  mode: "create" | "edit";
  initialProfile?: PublicLeaderboardProfile | null;
  isSubmitting?: boolean;
  error?: LeaderboardModalError | null;
  onDismissError?: () => void;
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
  isSubmitting = false,
  error = null,
  onDismissError,
  onSubmit,
  onCancel,
}: LeaderboardProfileModalProps) {
  const insets = useSafeAreaInsets();
  const slideAnim = useRef(new Animated.Value(32)).current;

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

      slideAnim.setValue(32);
      Animated.spring(slideAnim, {
        toValue: 0,
        damping: 24,
        stiffness: 260,
        mass: 0.9,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, initialProfile, slideAnim]);

  const trimmedName = userName.trim();
  const validationError = validateUserName(userName);
  const canSubmit = validationError === null && !isSubmitting;
  const isCreate = mode === "create";
  const hasName = trimmedName.length > 0;
  const showError = touched && Boolean(validationError);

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
      <View style={styles.modalRoot}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.overlay}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={onCancel}
            accessibilityRole="button"
            accessibilityLabel="Close modal"
          />

          <Animated.View
            style={[
              styles.sheet,
              {
                paddingBottom: Math.max(insets.bottom, 16) + 4,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <View style={styles.handleWrap}>
              <View style={styles.handle} />
            </View>

            <View style={styles.headerRow}>
              <View style={styles.headerTextWrap}>
                <Text style={styles.title}>
                  {isCreate ? "Join Leaderboard" : "Edit Public Profile"}
                </Text>
                <Text style={styles.subtitle}>
                  Your real name stays hidden from other students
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
              {/* Centered Identity Preview */}
              <View style={styles.previewWrap}>
                <View style={styles.previewAvatarFrame}>
                  <UserAvatar
                    avatarUrl={selectedAvatar}
                    userName={trimmedName || "You"}
                    size={84}
                  />
                </View>

                <Text
                  style={[
                    styles.previewName,
                    !hasName && styles.previewNamePlaceholder,
                  ]}
                  numberOfLines={1}
                >
                  {hasName ? trimmedName : "your_nickname"}
                </Text>
              </View>

              {/* Avatar Grid */}
              <View style={styles.fieldBlock}>
                <Text style={styles.fieldLabel}>Avatar</Text>

                <View style={styles.avatarGrid}>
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
                            styles.avatarRing,
                            isSelected && styles.avatarRingSelected,
                            pressed && styles.avatarPressed,
                          ]}
                        >
                          <UserAvatar
                            avatarUrl={preset.id}
                            userName={preset.label}
                            size={56}
                          />
                        </Pressable>
                      </View>
                    );
                  })}
                </View>
              </View>

              {/* Username Field */}
              <View style={styles.fieldBlock}>
                <View style={styles.fieldHeaderRow}>
                  <Text style={styles.fieldLabel}>Username</Text>
                  <Text
                    style={[styles.counterText, showError && styles.errorText]}
                  >
                    {trimmedName.length}/{MAX_LENGTH}
                  </Text>
                </View>

                <View
                  style={[
                    styles.inputWrap,
                    isInputFocused && styles.inputWrapFocused,
                    showError && styles.inputWrapError,
                  ]}
                >
                  <TextInput
                    value={userName}
                    onChangeText={(text) => {
                      setUserName(text);
                      if (!touched) setTouched(true);
                      if (error) onDismissError?.();
                    }}
                    onFocus={() => setIsInputFocused(true)}
                    onBlur={() => setIsInputFocused(false)}
                    placeholder="e.g. night_fox"
                    placeholderTextColor="#9A948C"
                    autoCapitalize="none"
                    autoCorrect={false}
                    maxLength={MAX_LENGTH}
                    returnKeyType="done"
                    onSubmitEditing={handleSave}
                    style={styles.input}
                  />

                  {userName.length > 0 && (
                    <Pressable
                      onPress={() => {
                        setUserName("");
                        setTouched(true);
                        if (error) onDismissError?.();
                      }}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel="Clear username"
                      style={({ pressed }) => [
                        styles.clearBtn,
                        pressed && styles.pressed,
                      ]}
                    >
                      <ClearInputIcon />
                    </Pressable>
                  )}
                </View>

                <Text
                  style={[styles.helperText, showError && styles.errorText]}
                >
                  {showError
                    ? validationError
                    : `${MIN_LENGTH}–${MAX_LENGTH} characters, no spaces`}
                </Text>
              </View>
            </ScrollView>

            <View style={styles.footer}>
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
                  {isSubmitting
                    ? isCreate
                      ? "Joining..."
                      : "Saving..."
                    : isCreate
                      ? "Join Leaderboard"
                      : "Save changes"}
                </Text>
              </Pressable>
            </View>
          </Animated.View>
        </KeyboardAvoidingView>

        {/* Render outside KeyboardAvoidingView so banner stays pinned at top */}
        <NotificationBanner
          triggerKey={error?.id}
          visible={Boolean(error)}
          title={error?.title}
          message={error?.message ?? null}
          variant="error"
          onHide={() => onDismissError?.()}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(23, 22, 26, 0.52)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "#F6F5F0",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 18,
    paddingTop: 10,
    maxHeight: "92%",
    shadowColor: "#17161A",
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: -8 },
    elevation: 16,
  },
  handleWrap: {
    alignItems: "center",
    paddingBottom: 12,
  },
  handle: {
    width: 40,
    height: 4.5,
    borderRadius: 999,
    backgroundColor: "#DDD8CF",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 14,
    paddingHorizontal: 2,
  },
  headerTextWrap: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontFamily: "Onest_800ExtraBold",
    fontSize: 23,
    lineHeight: 28,
    color: "#17161A",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: "Onest_400Regular",
    fontSize: 13.5,
    lineHeight: 18,
    color: "#6B665F",
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#EAE6DE",
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    gap: 22,
    paddingTop: 4,
    paddingBottom: 8,
  },

  /* Centered Preview */
  previewWrap: {
    alignItems: "center",
    gap: 10,
    paddingVertical: 4,
  },
  previewAvatarFrame: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E8E4DC",
  },
  previewName: {
    fontFamily: "Onest_700Bold",
    fontSize: 19,
    lineHeight: 24,
    color: "#17161A",
    letterSpacing: -0.3,
  },
  previewNamePlaceholder: {
    color: "#9A948C",
  },

  /* Form Blocks */
  fieldBlock: {
    gap: 10,
  },
  fieldHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  fieldLabel: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 13.5,
    color: "#5F5A55",
  },

  /* Avatar Grid */
  avatarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: 10,
    marginHorizontal: -4,
  },
  avatarCell: {
    width: "25%",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2.5,
    borderColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarRingSelected: {
    borderColor: "#003C7D",
    backgroundColor: "#FFFFFF",
  },
  avatarPressed: {
    transform: [{ scale: 0.94 }],
  },

  /* Username Input */
  counterText: {
    fontFamily: "Onest_500Medium",
    fontSize: 12.5,
    color: "#8B857D",
    fontVariant: ["tabular-nums"],
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: "#E7E3DC",
    paddingLeft: 15,
    paddingRight: 10,
    height: 52,
    gap: 8,
  },
  inputWrapFocused: {
    borderColor: "#003C7D",
  },
  inputWrapError: {
    borderColor: "#C62828",
  },
  input: {
    flex: 1,
    fontFamily: "Onest_600SemiBold",
    fontSize: 15.5,
    color: "#17161A",
    paddingVertical: 0,
  },
  clearBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#EFECE6",
    alignItems: "center",
    justifyContent: "center",
  },
  helperText: {
    fontFamily: "Onest_400Regular",
    fontSize: 12.5,
    color: "#8B857D",
    marginTop: -4,
  },
  errorText: {
    fontFamily: "Onest_600SemiBold",
    color: "#C62828",
  },

  /* Footer */
  footer: {
    paddingTop: 14,
  },
  primaryBtn: {
    height: 52,
    borderRadius: 16,
    backgroundColor: "#003C7D",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnDisabled: {
    opacity: 0.4,
  },
  primaryBtnText: {
    fontFamily: "Onest_700Bold",
    fontSize: 15.5,
    color: "#FFFFFF",
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },
});
