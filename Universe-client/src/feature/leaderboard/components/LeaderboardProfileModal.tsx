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
import { DefaultAvatarId, PublicLeaderboardProfile } from "../types/index";
import { DEFAULT_AVATARS } from "../data/defaultAvatars";
import { CloseIcon, UserAvatar } from "./LeaderboardShared";

const CheckIcon = () => (
  <Svg width={10} height={10} viewBox="0 0 14 14" fill="none">
    <Path
      d="M2.5 7.5L5.5 10.5L11.5 3.5"
      stroke="#FFFFFF"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const ShieldIcon = () => (
  <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 3L5 6V11.5C5 16.2 7.9 19.9 12 21C16.1 19.9 19 16.2 19 11.5V6L12 3Z"
      stroke="rgba(255,255,255,0.8)"
      strokeWidth={2}
      strokeLinejoin="round"
    />
    <Path
      d="M9.5 12L11.2 13.7L14.8 10.1"
      stroke="rgba(255,255,255,0.9)"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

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
  const error = validateUserName(userName);
  const canSubmit = error === null;
  const isCreate = mode === "create";
  const hasName = trimmedName.length > 0;
  const showError = touched && Boolean(error);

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
                Choose how other students see you in campus rankings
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
            {/* Signature Burgundy Hero Preview */}
            <View style={styles.heroCard}>
              <View pointerEvents="none" style={styles.heroGlowTop} />
              <View pointerEvents="none" style={styles.heroGlowBottom} />

              <View style={styles.heroTopRow}>
                <View style={styles.liveBadge}>
                  <View style={styles.liveDot} />
                  <Text style={styles.liveBadgeText}>PUBLIC CARD</Text>
                </View>

                <View style={styles.privacyTag}>
                  <ShieldIcon />
                  <Text style={styles.privacyText}>Real name hidden</Text>
                </View>
              </View>

              <View style={styles.heroIdentityRow}>
                <View style={styles.heroAvatarRing}>
                  <UserAvatar
                    avatarUrl={selectedAvatar}
                    userName={trimmedName || "You"}
                    size={54}
                  />
                </View>

                <View style={styles.heroInfo}>
                  <Text
                    style={[
                      styles.heroName,
                      !hasName && styles.heroNamePlaceholder,
                    ]}
                    numberOfLines={1}
                  >
                    {hasName ? trimmedName : "your_nickname"}
                  </Text>
                  <Text style={styles.heroMeta} numberOfLines={1}>
                    {selectedPreset
                      ? `${selectedPreset.label} avatar · Campus season`
                      : "Campus season"}
                  </Text>
                </View>

                <View style={styles.heroYouPill}>
                  <Text style={styles.heroYouPillText}>You</Text>
                </View>
              </View>
            </View>

            {/* Avatar Selection Card */}
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionLabel}>Choose avatar</Text>
                {selectedPreset && (
                  <View style={styles.presetChip}>
                    <Text style={styles.presetChipText}>
                      {selectedPreset.label}
                    </Text>
                  </View>
                )}
              </View>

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
                          size={54}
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

            {/* Username Card */}
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionLabel}>Username</Text>
                <View
                  style={[
                    styles.counterPill,
                    canSubmit && styles.counterPillValid,
                    showError && styles.counterPillError,
                  ]}
                >
                  <Text
                    style={[
                      styles.counterText,
                      canSubmit && styles.counterTextValid,
                      showError && styles.counterTextError,
                    ]}
                  >
                    {trimmedName.length}/{MAX_LENGTH}
                  </Text>
                </View>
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

              <Text style={[styles.helperText, showError && styles.errorText]}>
                {showError
                  ? error
                  : `${MIN_LENGTH}–${MAX_LENGTH} characters, no spaces`}
              </Text>
            </View>
          </ScrollView>

          <View style={styles.footer}>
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
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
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
    marginBottom: 16,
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
    gap: 12,
    paddingBottom: 6,
  },

  /* Signature Burgundy Hero Card */
  heroCard: {
    backgroundColor: "#8A1C33",
    borderRadius: 24,
    padding: 16,
    gap: 14,
    overflow: "hidden",
    shadowColor: "#5C1020",
    shadowOpacity: 0.22,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
  heroGlowTop: {
    position: "absolute",
    top: -42,
    right: -28,
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: "rgba(255, 255, 255, 0.07)",
  },
  heroGlowBottom: {
    position: "absolute",
    bottom: -56,
    left: -24,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(0, 0, 0, 0.1)",
  },
  heroTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255, 255, 255, 0.16)",
    paddingHorizontal: 10,
    paddingVertical: 4.5,
    borderRadius: 999,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#FFFFFF",
  },
  liveBadgeText: {
    fontFamily: "Onest_700Bold",
    fontSize: 10.5,
    letterSpacing: 0.7,
    color: "#FFFFFF",
  },
  privacyTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  privacyText: {
    fontFamily: "Onest_500Medium",
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.78)",
  },
  heroIdentityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  heroAvatarRing: {
    padding: 2.5,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: "rgba(255, 255, 255, 0.36)",
    backgroundColor: "rgba(255, 255, 255, 0.08)",
  },
  heroInfo: {
    flex: 1,
    gap: 2,
  },
  heroName: {
    fontFamily: "Onest_800ExtraBold",
    fontSize: 18,
    lineHeight: 22,
    color: "#FFFFFF",
    letterSpacing: -0.3,
  },
  heroNamePlaceholder: {
    color: "rgba(255, 255, 255, 0.48)",
  },
  heroMeta: {
    fontFamily: "Onest_400Regular",
    fontSize: 12.5,
    color: "rgba(255, 255, 255, 0.72)",
  },
  heroYouPill: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  heroYouPillText: {
    fontFamily: "Onest_700Bold",
    fontSize: 12.5,
    color: "#8A1C33",
  },

  /* White Layered Sections */
  sectionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: "#ECE8E1",
    shadowColor: "#17161A",
    shadowOpacity: 0.025,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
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
    letterSpacing: -0.2,
  },
  presetChip: {
    backgroundColor: "#EBF3FC",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  presetChipText: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 12,
    color: "#003C7D",
  },

  /* Avatar Grid */
  avatarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: 12,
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
    borderWidth: 2,
    borderColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  avatarRingSelected: {
    borderColor: "#8A1C33",
    backgroundColor: "#FFFFFF",
  },
  avatarPressed: {
    transform: [{ scale: 0.94 }],
  },
  checkBadge: {
    position: "absolute",
    right: -1,
    bottom: -1,
    width: 21,
    height: 21,
    borderRadius: 10.5,
    backgroundColor: "#8A1C33",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  /* Username Input */
  counterPill: {
    backgroundColor: "#F4F2EE",
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 999,
  },
  counterPillValid: {
    backgroundColor: "#EBF3FC",
  },
  counterPillError: {
    backgroundColor: "#FDECEC",
  },
  counterText: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 12,
    color: "#736D66",
    fontVariant: ["tabular-nums"],
  },
  counterTextValid: {
    color: "#003C7D",
  },
  counterTextError: {
    color: "#C62828",
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F6F5F0",
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#EAE6DF",
    paddingLeft: 15,
    paddingRight: 10,
    height: 52,
    gap: 8,
  },
  inputWrapFocused: {
    backgroundColor: "#FFFFFF",
    borderColor: "#003C7D",
  },
  inputWrapError: {
    backgroundColor: "#FFF9F9",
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
    backgroundColor: "#E7E3DC",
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

  /* Footer Actions */
  footer: {
    flexDirection: "row",
    gap: 10,
    paddingTop: 14,
  },
  secondaryBtn: {
    paddingHorizontal: 20,
    height: 52,
    borderRadius: 17,
    backgroundColor: "#EAE6DE",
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
    height: 52,
    borderRadius: 17,
    backgroundColor: "#8A1C33",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#6B1225",
    shadowOpacity: 0.24,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  primaryBtnDisabled: {
    opacity: 0.42,
    shadowOpacity: 0,
    elevation: 0,
  },
  primaryBtnText: {
    fontFamily: "Onest_700Bold",
    fontSize: 15.5,
    color: "#FFFFFF",
    letterSpacing: -0.1,
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.975 }],
  },
});
