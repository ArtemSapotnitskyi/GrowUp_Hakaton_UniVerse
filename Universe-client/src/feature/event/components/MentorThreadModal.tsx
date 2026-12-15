import React, {
  type ComponentRef,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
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
import { CheckCircle2, RefreshCw, Send } from "lucide-react-native";
import NotificationBanner from "@/components/ui/NotificationBanner/NotificationBanner";
import { eventsService, getEventsError } from "@/services/events.service";
import type { EventModalBanner, MentorMessage, MentorRequest } from "../types";
import { formatMessageTime } from "../utils/eventHelpers";
import { ModalCloseIcon } from "./EventShared";

interface MentorThreadModalProps {
  visible: boolean;
  request: MentorRequest | null;
  onClose: () => void;
  onUpdate: (request: MentorRequest) => void;
  onCompleted?: () => void;
}

export default function MentorThreadModal({
  visible,
  request,
  onClose,
  onUpdate,
  onCompleted,
}: MentorThreadModalProps) {
  const insets = useSafeAreaInsets();
  const slideAnim = useRef(new Animated.Value(32)).current;
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const busyRef = useRef(false);
  const mountedRef = useRef(true);

  const [messages, setMessages] = useState<MentorMessage[] | null>(null);
  const [draft, setDraft] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [banner, setBanner] = useState<EventModalBanner | null>(null);

  const requestId = request?.id;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const showBanner = useCallback(
    (
      title: string,
      message: string,
      variant: EventModalBanner["variant"] = "error",
    ) => {
      if (!mountedRef.current) return;
      setBanner({ id: Date.now(), title, message, variant });
    },
    [],
  );

  const scrollToBottom = useCallback((animated = true) => {
    requestAnimationFrame(() => {
      scrollRef.current?.scrollToEnd({ animated });
    });
  }, []);

  const fetchThread = useCallback(
    async (id: string, silent = false) => {
      if (!silent) setIsLoading(true);
      try {
        const [threadMessages, allRequests] = await Promise.all([
          eventsService.getMentorMessages(id),
          eventsService.getMentorRequests().catch(() => null),
        ]);

        if (!mountedRef.current) return;

        setMessages(threadMessages);
        if (allRequests) {
          const updated = allRequests.find((item) => item.id === id);
          if (updated) onUpdate(updated);
        }
        scrollToBottom(false);
      } catch (err) {
        if (!silent) {
          showBanner("Could not load messages", getEventsError(err).message);
        }
      } finally {
        if (mountedRef.current && !silent) setIsLoading(false);
      }
    },
    [onUpdate, scrollToBottom, showBanner],
  );

  useEffect(() => {
    if (visible && requestId) {
      setMessages(null);
      setDraft("");
      setBanner(null);

      slideAnim.setValue(32);
      Animated.spring(slideAnim, {
        toValue: 0,
        damping: 24,
        stiffness: 260,
        mass: 0.9,
        useNativeDriver: true,
      }).start();

      void fetchThread(requestId);
    }
  }, [visible, requestId, fetchThread, slideAnim]);

  const handleRefresh = () => {
    if (!requestId || isLoading || isSending || isCompleting) return;
    setBanner(null);
    void fetchThread(requestId);
  };

  const handleSend = async () => {
    const cleanText = draft.trim();
    if (!requestId || !cleanText || busyRef.current) return;

    busyRef.current = true;
    setIsSending(true);
    setBanner(null);

    try {
      const sent = await eventsService.sendMentorMessage(requestId, cleanText);
      if (!mountedRef.current) return;

      setMessages((current) => [...(current ?? []), sent]);
      setDraft("");
      scrollToBottom(true);

      void fetchThread(requestId, true);
    } catch (err) {
      showBanner("Message not sent", getEventsError(err).message);
    } finally {
      busyRef.current = false;
      if (mountedRef.current) setIsSending(false);
    }
  };

  const handleComplete = async () => {
    if (!requestId || busyRef.current) return;

    busyRef.current = true;
    setIsCompleting(true);
    setBanner(null);

    try {
      const updated = await eventsService.changeMentorRequest(
        requestId,
        "complete",
      );
      if (!mountedRef.current) return;

      onUpdate(updated);
      onCompleted?.();
      showBanner(
        "Help confirmed",
        "Thank you! The mentor reward has been issued.",
        "success",
      );
    } catch (err) {
      showBanner("Could not confirm", getEventsError(err).message);
    } finally {
      busyRef.current = false;
      if (mountedRef.current) setIsCompleting(false);
    }
  };

  const isBusy = isLoading || isSending || isCompleting;
  const canSend = Boolean(draft.trim()) && !isSending && !isCompleting;

  const subtitle = !request
    ? ""
    : request.status === "completed"
      ? "Completed conversation"
      : request.isAuthor && request.helperName
        ? `Private chat with ${request.helperName}`
        : `Private chat with ${request.authorName}`;

  return (
    <Modal
      visible={visible && Boolean(request)}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.modalRoot}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.overlay}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Close chat"
          />

          <Animated.View
            style={[
              styles.sheet,
              {
                paddingBottom: Math.max(insets.bottom, 14) + 4,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <View style={styles.handleWrap}>
              <View style={styles.handle} />
            </View>

            <View style={styles.headerRow}>
              <View style={styles.headerTextWrap}>
                <Text style={styles.title} numberOfLines={2}>
                  {request?.title ?? ""}
                </Text>
                <Text style={styles.subtitle} numberOfLines={1}>
                  {subtitle}
                </Text>
              </View>

              <View style={styles.headerActions}>
                <Pressable
                  onPress={handleRefresh}
                  disabled={isBusy}
                  accessibilityRole="button"
                  accessibilityLabel="Refresh messages"
                  style={({ pressed }) => [
                    styles.iconBtn,
                    isBusy && styles.iconBtnDisabled,
                    pressed && !isBusy && styles.pressed,
                  ]}
                >
                  <RefreshCw size={17} color="#003C7D" strokeWidth={2.2} />
                </Pressable>

                <Pressable
                  onPress={onClose}
                  accessibilityRole="button"
                  accessibilityLabel="Close"
                  style={({ pressed }) => [
                    styles.iconBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <ModalCloseIcon color="#17161A" />
                </Pressable>
              </View>
            </View>

            <ScrollView
              ref={scrollRef}
              style={styles.thread}
              contentContainerStyle={styles.messagesContainer}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {isLoading && messages === null && (
                <ActivityIndicator color="#003C7D" style={styles.loader} />
              )}

              {messages?.length === 0 && (
                <View style={styles.emptyWrap}>
                  <Text style={styles.emptyText}>
                    No messages yet. Say hi to coordinate!
                  </Text>
                </View>
              )}

              {messages?.map((message) => (
                <View
                  key={message.id}
                  style={[
                    styles.bubble,
                    message.isMine ? styles.ownBubble : styles.peerBubble,
                  ]}
                >
                  <Text
                    style={[
                      styles.bubbleMeta,
                      message.isMine && styles.ownBubbleMeta,
                    ]}
                  >
                    {message.isMine ? "You" : message.authorName} ·{" "}
                    {formatMessageTime(message.createdAt)}
                  </Text>
                  <Text style={styles.bubbleBody}>{message.text}</Text>
                </View>
              ))}
            </ScrollView>

            {request?.status === "assigned" && (
              <View style={styles.composerBlock}>
                <View style={styles.composerRow}>
                  <View
                    style={[
                      styles.inputWrap,
                      isInputFocused && styles.inputWrapFocused,
                    ]}
                  >
                    <TextInput
                      value={draft}
                      onChangeText={setDraft}
                      onFocus={() => setIsInputFocused(true)}
                      onBlur={() => setIsInputFocused(false)}
                      placeholder="Write a message..."
                      placeholderTextColor="#9A948C"
                      maxLength={2000}
                      multiline
                      editable={!isSending && !isCompleting}
                      style={styles.input}
                    />
                  </View>

                  <Pressable
                    onPress={handleSend}
                    disabled={!canSend}
                    accessibilityRole="button"
                    accessibilityLabel="Send message"
                    style={({ pressed }) => [
                      styles.sendBtn,
                      !canSend && styles.sendBtnDisabled,
                      pressed && canSend && styles.pressed,
                    ]}
                  >
                    {isSending ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <Send size={18} color="#FFFFFF" strokeWidth={2.2} />
                    )}
                  </Pressable>
                </View>

                {request.isAuthor && (
                  <Pressable
                    onPress={handleComplete}
                    disabled={isCompleting || isSending}
                    accessibilityRole="button"
                    style={({ pressed }) => [
                      styles.confirmBtn,
                      (isCompleting || isSending) && styles.confirmBtnDisabled,
                      pressed && !isCompleting && styles.pressed,
                    ]}
                  >
                    {isCompleting ? (
                      <ActivityIndicator size="small" color="#15803D" />
                    ) : (
                      <>
                        <CheckCircle2
                          size={18}
                          color="#15803D"
                          strokeWidth={2.2}
                        />
                        <Text style={styles.confirmBtnText}>
                          Confirm help received
                        </Text>
                      </>
                    )}
                  </Pressable>
                )}
              </View>
            )}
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
    height: "88%",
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
    gap: 10,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E7E3DC",
  },
  headerTextWrap: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: "Onest_800ExtraBold",
    fontSize: 20,
    lineHeight: 25,
    color: "#17161A",
    letterSpacing: -0.4,
  },
  subtitle: {
    fontFamily: "Onest_400Regular",
    fontSize: 13,
    color: "#6B665F",
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#EAE6DE",
    alignItems: "center",
    justifyContent: "center",
  },
  iconBtnDisabled: {
    opacity: 0.5,
  },
  thread: {
    flex: 1,
  },
  messagesContainer: {
    paddingVertical: 14,
    gap: 10,
    flexGrow: 1,
  },
  loader: {
    marginTop: 28,
  },
  emptyWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
  },
  emptyText: {
    fontFamily: "Onest_400Regular",
    fontSize: 14,
    color: "#8B857D",
    textAlign: "center",
  },
  bubble: {
    maxWidth: "85%",
    borderRadius: 16,
    paddingHorizontal: 13,
    paddingVertical: 10,
    gap: 4,
  },
  peerBubble: {
    alignSelf: "flex-start",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E8E4DC",
    borderBottomLeftRadius: 6,
  },
  ownBubble: {
    alignSelf: "flex-end",
    backgroundColor: "#D6E6FA",
    borderBottomRightRadius: 6,
  },
  bubbleMeta: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 11.5,
    color: "#6B665F",
  },
  ownBubbleMeta: {
    color: "#003C7D",
  },
  bubbleBody: {
    fontFamily: "Onest_400Regular",
    fontSize: 14.5,
    lineHeight: 20,
    color: "#17161A",
  },
  composerBlock: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#E7E3DC",
    gap: 10,
  },
  composerRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
  },
  inputWrap: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#E7E3DC",
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 46,
    maxHeight: 110,
    justifyContent: "center",
  },
  inputWrapFocused: {
    borderColor: "#003C7D",
  },
  input: {
    fontFamily: "Onest_400Regular",
    fontSize: 15,
    color: "#17161A",
    paddingVertical: 0,
  },
  sendBtn: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: "#003C7D",
    alignItems: "center",
    justifyContent: "center",
  },
  sendBtnDisabled: {
    opacity: 0.4,
  },
  confirmBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 46,
    borderRadius: 14,
    backgroundColor: "#EAF7EE",
    borderWidth: 1,
    borderColor: "#CBE9D5",
  },
  confirmBtnDisabled: {
    opacity: 0.5,
  },
  confirmBtnText: {
    fontFamily: "Onest_700Bold",
    fontSize: 14.5,
    color: "#15803D",
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.97 }],
  },
});
