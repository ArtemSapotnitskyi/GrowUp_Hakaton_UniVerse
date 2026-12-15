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
import NotificationBanner from "@/components/ui/NotificationBanner/NotificationBanner";
import { eventsService, getEventsError } from "@/services/events.service";
import type {
  CreateModalMode,
  EventCard,
  EventModalBanner,
  MentorRequest,
} from "../types";
import { parseLocalDateTime } from "../utils/eventHelpers";
import { ClearInputIcon, ModalCloseIcon } from "./EventShared";

interface EventCreateModalProps {
  visible: boolean;
  mode: CreateModalMode | null;
  onClose: () => void;
  onEventCreated: (event: EventCard) => void;
  onMentorRequestCreated: (request: MentorRequest) => void;
}

const TITLE_MAX = 120;
const DESCRIPTION_MAX = 2000;
const LOCATION_MAX = 300;

type FieldKey =
  | "title"
  | "description"
  | "date"
  | "startTime"
  | "endTime"
  | "location";

export default function EventCreateModal({
  visible,
  mode,
  onClose,
  onEventCreated,
  onMentorRequestCreated,
}: EventCreateModalProps) {
  const insets = useSafeAreaInsets();
  const slideAnim = useRef(new Animated.Value(32)).current;
  const submittingRef = useRef(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [focusedField, setFocusedField] = useState<FieldKey | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [banner, setBanner] = useState<EventModalBanner | null>(null);

  const isMeetup = mode === "meetups";

  useEffect(() => {
    if (visible) {
      setTitle("");
      setDescription("");
      setLocation("");
      setDate("");
      setStartTime("");
      setEndTime("");
      setFocusedField(null);
      setBanner(null);

      slideAnim.setValue(32);
      Animated.spring(slideAnim, {
        toValue: 0,
        damping: 24,
        stiffness: 260,
        mass: 0.9,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, mode, slideAnim]);

  const showBanner = (titleText: string, message: string) => {
    setBanner({
      id: Date.now(),
      title: titleText,
      message,
      variant: "error",
    });
  };

  const handleClose = () => {
    if (submittingRef.current) return;
    onClose();
  };

  const handleSubmit = async () => {
    if (submittingRef.current || !mode) return;

    const cleanTitle = title.trim();
    const cleanDescription = description.trim();

    if (!cleanTitle || !cleanDescription) {
      showBanner(
        "Missing details",
        `Please enter a ${isMeetup ? "title" : "topic"} and description.`,
      );
      return;
    }

    let startsAtIso: string | undefined;
    let endsAtIso: string | undefined;
    const cleanLocation = location.trim();

    if (isMeetup) {
      const startsAt = parseLocalDateTime(date, startTime);
      const endsAt = parseLocalDateTime(date, endTime);

      if (!startsAt || !endsAt) {
        showBanner(
          "Invalid schedule",
          "Use YYYY-MM-DD for date and HH:MM for start and end times.",
        );
        return;
      }
      if (startsAt >= endsAt) {
        showBanner("Invalid time range", "End time must be after start time.");
        return;
      }
      if (endsAt.getTime() <= Date.now()) {
        showBanner("Past date", "Meetup time must be in the future.");
        return;
      }
      if (!cleanLocation) {
        showBanner("Missing location", "Enter a campus room, place, or link.");
        return;
      }

      startsAtIso = startsAt.toISOString();
      endsAtIso = endsAt.toISOString();
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setBanner(null);

    try {
      if (isMeetup && startsAtIso && endsAtIso) {
        const created = await eventsService.createMeetup({
          title: cleanTitle,
          description: cleanDescription,
          location: cleanLocation,
          startsAt: startsAtIso,
          endsAt: endsAtIso,
        });
        onEventCreated(created);
      } else {
        const created = await eventsService.createMentorRequest({
          title: cleanTitle,
          description: cleanDescription,
        });
        onMentorRequestCreated(created);
      }
      onClose();
    } catch (err) {
      showBanner("Could not publish", getEventsError(err).message);
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const canSubmit = isMeetup
    ? Boolean(
        title.trim() &&
        description.trim() &&
        date.trim() &&
        startTime.trim() &&
        endTime.trim() &&
        location.trim(),
      ) && !isSubmitting
    : Boolean(title.trim() && description.trim()) && !isSubmitting;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <View style={styles.modalRoot}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.overlay}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={handleClose}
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
                  {isMeetup ? "Create Meetup" : "Request Help"}
                </Text>
                <Text style={styles.subtitle}>
                  {isMeetup
                    ? "Organize a student session or campus hangout"
                    : "Describe what you need help with from a peer mentor"}
                </Text>
              </View>

              <Pressable
                onPress={handleClose}
                disabled={isSubmitting}
                accessibilityRole="button"
                accessibilityLabel="Close"
                style={({ pressed }) => [
                  styles.closeBtn,
                  pressed && styles.pressed,
                ]}
              >
                <ModalCloseIcon color="#17161A" />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.body}
            >
              {/* Title / Topic */}
              <View style={styles.fieldBlock}>
                <View style={styles.fieldHeaderRow}>
                  <Text style={styles.fieldLabel}>
                    {isMeetup ? "Title" : "Topic"}
                  </Text>
                  <Text style={styles.counterText}>
                    {title.trim().length}/{TITLE_MAX}
                  </Text>
                </View>

                <View
                  style={[
                    styles.inputWrap,
                    focusedField === "title" && styles.inputWrapFocused,
                  ]}
                >
                  <TextInput
                    value={title}
                    onChangeText={(text) => {
                      setTitle(text);
                      if (banner) setBanner(null);
                    }}
                    onFocus={() => setFocusedField("title")}
                    onBlur={() => setFocusedField(null)}
                    placeholder={
                      isMeetup
                        ? "e.g. Calculus Exam Prep"
                        : "e.g. Help with React Native navigation"
                    }
                    placeholderTextColor="#9A948C"
                    maxLength={TITLE_MAX}
                    editable={!isSubmitting}
                    returnKeyType="next"
                    style={styles.input}
                  />
                  {title.length > 0 && !isSubmitting && (
                    <Pressable
                      onPress={() => setTitle("")}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel="Clear title"
                      style={styles.clearBtn}
                    >
                      <ClearInputIcon />
                    </Pressable>
                  )}
                </View>
              </View>

              {/* Description */}
              <View style={styles.fieldBlock}>
                <View style={styles.fieldHeaderRow}>
                  <Text style={styles.fieldLabel}>Description</Text>
                  <Text style={styles.counterText}>
                    {description.trim().length}/{DESCRIPTION_MAX}
                  </Text>
                </View>

                <View
                  style={[
                    styles.inputWrap,
                    styles.multilineWrap,
                    focusedField === "description" && styles.inputWrapFocused,
                  ]}
                >
                  <TextInput
                    value={description}
                    onChangeText={(text) => {
                      setDescription(text);
                      if (banner) setBanner(null);
                    }}
                    onFocus={() => setFocusedField("description")}
                    onBlur={() => setFocusedField(null)}
                    placeholder={
                      isMeetup
                        ? "What will you do, what to bring..."
                        : "Share the details and where you got stuck..."
                    }
                    placeholderTextColor="#9A948C"
                    maxLength={DESCRIPTION_MAX}
                    multiline
                    textAlignVertical="top"
                    editable={!isSubmitting}
                    style={[styles.input, styles.multilineInput]}
                  />
                </View>
              </View>

              {/* Meetup-only fields */}
              {isMeetup && (
                <>
                  <View style={styles.fieldBlock}>
                    <Text style={styles.fieldLabel}>Date (YYYY-MM-DD)</Text>
                    <View
                      style={[
                        styles.inputWrap,
                        focusedField === "date" && styles.inputWrapFocused,
                      ]}
                    >
                      <TextInput
                        value={date}
                        onChangeText={(text) => {
                          setDate(text);
                          if (banner) setBanner(null);
                        }}
                        onFocus={() => setFocusedField("date")}
                        onBlur={() => setFocusedField(null)}
                        placeholder="2026-12-20"
                        placeholderTextColor="#9A948C"
                        keyboardType="numbers-and-punctuation"
                        maxLength={10}
                        editable={!isSubmitting}
                        style={styles.input}
                      />
                    </View>
                  </View>

                  <View style={styles.timeRow}>
                    <View style={[styles.fieldBlock, styles.timeField]}>
                      <Text style={styles.fieldLabel}>Starts (HH:MM)</Text>
                      <View
                        style={[
                          styles.inputWrap,
                          focusedField === "startTime" &&
                            styles.inputWrapFocused,
                        ]}
                      >
                        <TextInput
                          value={startTime}
                          onChangeText={(text) => {
                            setStartTime(text);
                            if (banner) setBanner(null);
                          }}
                          onFocus={() => setFocusedField("startTime")}
                          onBlur={() => setFocusedField(null)}
                          placeholder="14:00"
                          placeholderTextColor="#9A948C"
                          keyboardType="numbers-and-punctuation"
                          maxLength={5}
                          editable={!isSubmitting}
                          style={styles.input}
                        />
                      </View>
                    </View>

                    <View style={[styles.fieldBlock, styles.timeField]}>
                      <Text style={styles.fieldLabel}>Ends (HH:MM)</Text>
                      <View
                        style={[
                          styles.inputWrap,
                          focusedField === "endTime" && styles.inputWrapFocused,
                        ]}
                      >
                        <TextInput
                          value={endTime}
                          onChangeText={(text) => {
                            setEndTime(text);
                            if (banner) setBanner(null);
                          }}
                          onFocus={() => setFocusedField("endTime")}
                          onBlur={() => setFocusedField(null)}
                          placeholder="15:30"
                          placeholderTextColor="#9A948C"
                          keyboardType="numbers-and-punctuation"
                          maxLength={5}
                          editable={!isSubmitting}
                          style={styles.input}
                        />
                      </View>
                    </View>
                  </View>

                  <View style={styles.fieldBlock}>
                    <Text style={styles.fieldLabel}>Place or link</Text>
                    <View
                      style={[
                        styles.inputWrap,
                        focusedField === "location" && styles.inputWrapFocused,
                      ]}
                    >
                      <TextInput
                        value={location}
                        onChangeText={(text) => {
                          setLocation(text);
                          if (banner) setBanner(null);
                        }}
                        onFocus={() => setFocusedField("location")}
                        onBlur={() => setFocusedField(null)}
                        placeholder="Main Campus Library, Hall 308"
                        placeholderTextColor="#9A948C"
                        maxLength={LOCATION_MAX}
                        editable={!isSubmitting}
                        style={styles.input}
                      />
                      {location.length > 0 && !isSubmitting && (
                        <Pressable
                          onPress={() => setLocation("")}
                          hitSlop={8}
                          accessibilityRole="button"
                          accessibilityLabel="Clear location"
                          style={styles.clearBtn}
                        >
                          <ClearInputIcon />
                        </Pressable>
                      )}
                    </View>
                  </View>
                </>
              )}
            </ScrollView>

            <View style={styles.footer}>
              <Pressable
                onPress={handleSubmit}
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
                    ? "Publishing..."
                    : isMeetup
                      ? "Publish Meetup"
                      : "Publish Request"}
                </Text>
              </Pressable>
            </View>
          </Animated.View>
        </KeyboardAvoidingView>

        <NotificationBanner
          triggerKey={banner?.id}
          visible={Boolean(banner)}
          title={banner?.title}
          message={banner?.message ?? null}
          variant={banner?.variant ?? "error"}
          onHide={() => setBanner(null)}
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
    gap: 16,
    paddingTop: 4,
    paddingBottom: 8,
  },
  fieldBlock: {
    gap: 8,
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
  counterText: {
    fontFamily: "Onest_400Regular",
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
  multilineWrap: {
    height: 112,
    alignItems: "flex-start",
    paddingVertical: 12,
  },
  inputWrapFocused: {
    borderColor: "#003C7D",
  },
  input: {
    flex: 1,
    fontFamily: "Onest_600SemiBold",
    fontSize: 15,
    color: "#17161A",
    paddingVertical: 0,
  },
  multilineInput: {
    height: "100%",
    fontFamily: "Onest_400Regular",
    lineHeight: 21,
  },
  clearBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#EFECE6",
    alignItems: "center",
    justifyContent: "center",
  },
  timeRow: {
    flexDirection: "row",
    gap: 10,
  },
  timeField: {
    flex: 1,
  },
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
