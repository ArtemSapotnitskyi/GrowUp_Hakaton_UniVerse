import React, {
  ComponentRef,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ArrowLeft,
  ArrowUp,
  CalendarClock,
  FileText,
  GraduationCap,
  MapPin,
  Paperclip,
  RotateCcw,
  Sparkles,
} from "lucide-react-native";
import { useNotification } from "@/components/ui/NotificationBanner/NotificationContext";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
  tag?: string;
}

interface QuickPrompt {
  id: string;
  title: string;
  subtitle: string;
  prompt: string;
  Icon: React.ComponentType<{ size?: number; color?: string }>;
}

const QUICK_PROMPTS: QuickPrompt[] = [
  {
    id: "form",
    title: "Fill a dean's office form",
    subtitle: "Conditional pass, retake or leave request",
    prompt: "Help me fill out a dean's office application form",
    Icon: FileText,
  },
  {
    id: "rules",
    title: "Study & exam rules",
    subtitle: "ECTS limits, retakes, credit deadlines",
    prompt: "What are the rules for retaking an exam at PolSl?",
    Icon: GraduationCap,
  },
  {
    id: "deadlines",
    title: "Academic calendar",
    subtitle: "Session dates & scholarship deadlines",
    prompt: "When are the upcoming exam session and scholarship deadlines?",
    Icon: CalendarClock,
  },
  {
    id: "campus",
    title: "Campus guidance",
    subtitle: "Dean's offices, library, student services",
    prompt: "Where is the Dean's Office for my faculty and what are its hours?",
    Icon: MapPin,
  },
];

function formatTime(): string {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, "0");
  const m = String(now.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}

// Temporary preview reply until AI backend is connected
function buildPreviewReply(prompt: string): { text: string; tag: string } {
  const lower = prompt.toLowerCase();

  if (lower.includes("form") || lower.includes("application")) {
    return {
      tag: "Form assistant · Preview",
      text: "I will soon be able to pre-fill PolSl dean's office forms using your USOS profile and export a ready-to-sign PDF. Live AI integration is coming in the next update.",
    };
  }

  return {
    tag: "PolSl AI · Preview",
    text: `Got your question: "${prompt}". Full answers based on Politechnika Śląska regulations and USOS data will be enabled once the AI backend goes live.`,
  };
}

export default function AssistantScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { showNotification } = useNotification();
  const {
    prompt: initialPrompt,
    draft: initialDraft,
    autoFocus,
  } = useLocalSearchParams<{
    prompt?: string;
    draft?: string;
    autoFocus?: string;
  }>();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState(() =>
    typeof initialDraft === "string" ? initialDraft : "",
  );
  const [isThinking, setIsThinking] = useState(false);

  const listRef = useRef<FlatList<ChatMessage>>(null);
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const replyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handledInitialPromptRef = useRef<string | null>(null);

  const clearReplyTimer = useCallback(() => {
    if (replyTimerRef.current) {
      clearTimeout(replyTimerRef.current);
      replyTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearReplyTimer();
  }, [clearReplyTimer]);

  const scrollToBottom = useCallback(() => {
    requestAnimationFrame(() => {
      listRef.current?.scrollToEnd({ animated: true });
    });
  }, []);

  const sendMessage = useCallback(
    (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed || isThinking) return;

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: "user",
        text: trimmed,
        timestamp: formatTime(),
      };

      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setIsThinking(true);
      scrollToBottom();

      clearReplyTimer();
      replyTimerRef.current = setTimeout(() => {
        const preview = buildPreviewReply(trimmed);
        const aiMsg: ChatMessage = {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: preview.text,
          tag: preview.tag,
          timestamp: formatTime(),
        };

        setMessages((prev) => [...prev, aiMsg]);
        setIsThinking(false);
        replyTimerRef.current = null;
        scrollToBottom();
      }, 750);
    },
    [clearReplyTimer, isThinking, scrollToBottom],
  );

  // Auto-send prompt when opened via HomeScreen submit or suggestion chip
  useEffect(() => {
    const cleanPrompt =
      typeof initialPrompt === "string" ? initialPrompt.trim() : "";
    if (!cleanPrompt || handledInitialPromptRef.current === cleanPrompt) return;

    handledInitialPromptRef.current = cleanPrompt;
    sendMessage(cleanPrompt);
  }, [initialPrompt, sendMessage]);

  // Focus composer smoothly when opened empty by tapping the HomeScreen card
  useEffect(() => {
    const hasInitialPrompt =
      typeof initialPrompt === "string" && initialPrompt.trim().length > 0;
    if (hasInitialPrompt || autoFocus !== "1") return;

    const focusTimer = setTimeout(() => {
      inputRef.current?.focus();
    }, 280);

    return () => clearTimeout(focusTimer);
  }, [autoFocus, initialPrompt]);

  const handleResetChat = () => {
    clearReplyTimer();
    setIsThinking(false);
    setMessages([]);
  };

  const handleAttachPress = () => {
    showNotification({
      title: "Attachments coming soon",
      message:
        "Uploading PDF forms and documents will be available in an upcoming update.",
      variant: "warning",
    });
  };

  const canSend = input.trim().length > 0 && !isThinking;
  const hasMessages = messages.length > 0;

  const renderMessage = ({ item }: { item: ChatMessage }) => {
    const isUser = item.role === "user";

    if (isUser) {
      return (
        <View style={styles.userRow}>
          <View style={styles.userBubble}>
            <Text style={styles.userBubbleText}>{item.text}</Text>
            <Text style={styles.userTime}>{item.timestamp}</Text>
          </View>
        </View>
      );
    }

    return (
      <View style={styles.assistantRow}>
        <View style={styles.assistantAvatar}>
          <Sparkles size={15} color="#003C7D" />
        </View>

        <View style={styles.assistantBubble}>
          {item.tag ? (
            <View style={styles.tagPill}>
              <Text style={styles.tagText}>{item.tag}</Text>
            </View>
          ) : null}
          <Text style={styles.assistantBubbleText}>{item.text}</Text>
          <Text style={styles.assistantTime}>{item.timestamp}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.root}>
      {/* Header */}
      <View
        style={[styles.header, { paddingTop: Math.max(insets.top, 16) + 6 }]}
      >
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
        >
          <ArrowLeft size={20} color="#17161A" />
        </Pressable>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>AI Assistant</Text>
          <View style={styles.betaPill}>
            <Text style={styles.betaText}>PREVIEW</Text>
          </View>
        </View>

        <Pressable
          onPress={handleResetChat}
          disabled={!hasMessages}
          accessibilityRole="button"
          accessibilityLabel="New chat"
          style={({ pressed }) => [
            styles.iconBtn,
            !hasMessages && styles.iconBtnDisabled,
            pressed && hasMessages && styles.pressed,
          ]}
        >
          <RotateCcw size={18} color="#17161A" />
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {!hasMessages ? (
          <ScrollView
            contentContainerStyle={styles.emptyContainer}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.heroWrap}>
              <View style={styles.heroBadge}>
                <Sparkles size={28} color="#003C7D" />
              </View>
              <Text style={styles.heroTitle}>How can I help today?</Text>
              <Text style={styles.heroSubtitle}>
                Ask about Politechnika Śląska rules, deadlines, or prepare
                dean&apos;s office forms in seconds.
              </Text>
            </View>

            <View style={styles.promptsGrid}>
              {QUICK_PROMPTS.map(({ id, title, subtitle, prompt, Icon }) => (
                <Pressable
                  key={id}
                  onPress={() => sendMessage(prompt)}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.promptCard,
                    pressed && styles.cardPressed,
                  ]}
                >
                  <View style={styles.promptIconBox}>
                    <Icon size={18} color="#003C7D" />
                  </View>
                  <View style={styles.promptTextWrap}>
                    <Text style={styles.promptTitle} numberOfLines={1}>
                      {title}
                    </Text>
                    <Text style={styles.promptSubtitle} numberOfLines={2}>
                      {subtitle}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </ScrollView>
        ) : (
          <FlatList
            ref={listRef}
            data={messages}
            keyExtractor={(item) => item.id}
            renderItem={renderMessage}
            contentContainerStyle={styles.chatContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={scrollToBottom}
            ListFooterComponent={
              isThinking ? (
                <View style={styles.assistantRow}>
                  <View style={styles.assistantAvatar}>
                    <Sparkles size={15} color="#003C7D" />
                  </View>
                  <View style={styles.thinkingBubble}>
                    <ActivityIndicator size="small" color="#003C7D" />
                    <Text style={styles.thinkingText}>Thinking...</Text>
                  </View>
                </View>
              ) : undefined
            }
          />
        )}

        {/* Composer */}
        <View
          style={[
            styles.composerWrap,
            { paddingBottom: Math.max(insets.bottom, 12) + 4 },
          ]}
        >
          <View style={styles.composerBox}>
            <Pressable
              onPress={handleAttachPress}
              accessibilityRole="button"
              accessibilityLabel="Attach document"
              style={({ pressed }) => [
                styles.attachBtn,
                pressed && styles.pressed,
              ]}
            >
              <Paperclip size={18} color="#5F5A55" />
            </Pressable>

            <TextInput
              ref={inputRef}
              value={input}
              onChangeText={setInput}
              placeholder="Ask about rules or fill a form..."
              placeholderTextColor="#736D66"
              multiline
              maxLength={800}
              style={styles.input}
            />

            <Pressable
              onPress={() => sendMessage(input)}
              disabled={!canSend}
              accessibilityRole="button"
              accessibilityLabel="Send message"
              style={({ pressed }) => [
                styles.sendBtn,
                canSend && styles.sendBtnActive,
                pressed && canSend && styles.pressed,
              ]}
            >
              <ArrowUp size={19} color={canSend ? "#FFFFFF" : "#736D66"} />
            </Pressable>
          </View>

          <Text style={styles.disclaimer}>
            Preview UI · AI answers may require verification with USOS
          </Text>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#F6F5F0",
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E5E1D8",
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#EFECE6",
    alignItems: "center",
    justifyContent: "center",
  },
  iconBtnDisabled: {
    opacity: 0.4,
  },
  headerCenter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerTitle: {
    fontFamily: "Onest_800ExtraBold",
    fontSize: 20,
    letterSpacing: -0.4,
    color: "#17161A",
  },
  betaPill: {
    backgroundColor: "#EBF3FC",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  betaText: {
    fontFamily: "Onest_700Bold",
    fontSize: 10,
    letterSpacing: 0.6,
    color: "#003C7D",
  },

  /* Empty State */
  emptyContainer: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 24,
  },
  heroWrap: {
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 8,
  },
  heroBadge: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: "#D0E5FB",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  heroTitle: {
    fontFamily: "Onest_800ExtraBold",
    fontSize: 24,
    letterSpacing: -0.4,
    color: "#17161A",
    textAlign: "center",
  },
  heroSubtitle: {
    fontFamily: "Onest_400Regular",
    fontSize: 14.5,
    lineHeight: 20,
    color: "#5F5A55",
    textAlign: "center",
  },
  promptsGrid: {
    gap: 10,
  },
  promptCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E5E1D8",
    padding: 14,
  },
  promptIconBox: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: "#EBF3FC",
    alignItems: "center",
    justifyContent: "center",
  },
  promptTextWrap: {
    flex: 1,
    gap: 2,
  },
  promptTitle: {
    fontFamily: "Onest_700Bold",
    fontSize: 14.5,
    color: "#17161A",
  },
  promptSubtitle: {
    fontFamily: "Onest_400Regular",
    fontSize: 12.5,
    lineHeight: 17,
    color: "#5F5A55",
  },

  /* Chat List */
  chatContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 20,
    gap: 14,
  },
  userRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  userBubble: {
    maxWidth: "82%",
    backgroundColor: "#003C7D",
    borderRadius: 20,
    borderBottomRightRadius: 6,
    paddingHorizontal: 15,
    paddingVertical: 11,
    gap: 4,
  },
  userBubbleText: {
    fontFamily: "Onest_400Regular",
    fontSize: 15,
    lineHeight: 21,
    color: "#FFFFFF",
  },
  userTime: {
    fontFamily: "Onest_400Regular",
    fontSize: 11,
    color: "rgba(255, 255, 255, 0.7)",
    alignSelf: "flex-end",
  },
  assistantRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
  },
  assistantAvatar: {
    width: 30,
    height: 30,
    borderRadius: 11,
    backgroundColor: "#D0E5FB",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  assistantBubble: {
    maxWidth: "82%",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E1D8",
    borderRadius: 20,
    borderBottomLeftRadius: 6,
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 6,
  },
  tagPill: {
    alignSelf: "flex-start",
    backgroundColor: "#FCEFD9",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  tagText: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 11,
    color: "#A15C00",
  },
  assistantBubbleText: {
    fontFamily: "Onest_400Regular",
    fontSize: 14.5,
    lineHeight: 20.5,
    color: "#17161A",
  },
  assistantTime: {
    fontFamily: "Onest_400Regular",
    fontSize: 11,
    color: "#8B857D",
    alignSelf: "flex-end",
  },
  thinkingBubble: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E1D8",
    borderRadius: 18,
    borderBottomLeftRadius: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  thinkingText: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 13.5,
    color: "#5F5A55",
  },

  /* Composer */
  composerWrap: {
    backgroundColor: "#F6F5F0",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#E5E1D8",
    paddingHorizontal: 14,
    paddingTop: 10,
    gap: 6,
  },
  composerBox: {
    flexDirection: "row",
    alignItems: "flex-end",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E1D8",
    borderRadius: 24,
    paddingHorizontal: 8,
    paddingVertical: 7,
    gap: 8,
  },
  attachBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#EFECE6",
    alignItems: "center",
    justifyContent: "center",
  },
  input: {
    flex: 1,
    fontFamily: "Onest_400Regular",
    fontSize: 15,
    lineHeight: 20,
    color: "#17161A",
    maxHeight: 110,
    paddingTop: Platform.OS === "ios" ? 9 : 7,
    paddingBottom: Platform.OS === "ios" ? 9 : 7,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#EFECE6",
    alignItems: "center",
    justifyContent: "center",
  },
  sendBtnActive: {
    backgroundColor: "#003C7D",
  },
  disclaimer: {
    fontFamily: "Onest_400Regular",
    fontSize: 11.5,
    color: "#8B857D",
    textAlign: "center",
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.96 }],
  },
  cardPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.985 }],
  },
});
