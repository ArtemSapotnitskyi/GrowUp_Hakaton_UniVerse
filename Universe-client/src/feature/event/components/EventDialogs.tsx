import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import Button from "@/components/ui/Button/Button";
import Input from "@/components/ui/Input/Input";
import {
  eventsService,
  getEventsError,
  type EventCard,
  type MentorMessage,
  type MentorRequest,
} from "@/services/events.service";

function EventDialog({ title, children, onClose }: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();

  return (
    <Modal animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={[styles.dialog, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 12 }]}
      >
        <View style={styles.heading}>
          <Text style={styles.title} accessibilityRole="header">{title}</Text>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close">
            <Feather name="x" size={25} color="#17161A" />
          </Pressable>
        </View>
        {children}
      </KeyboardAvoidingView>
    </Modal>
  );
}

function localDateTime(day: string, time: string): Date | null {
  const dateParts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day.trim());
  const timeParts = /^(\d{2}):(\d{2})$/.exec(time.trim());
  if (!dateParts || !timeParts) return null;

  const [, yearText, monthText, dayText] = dateParts;
  const [, hoursText, minutesText] = timeParts;
  const [year, month, date, hours, minutes] = [yearText, monthText, dayText, hoursText, minutesText].map(Number);
  const value = new Date(year, month - 1, date, hours, minutes);
  if (
    value.getFullYear() !== year ||
    value.getMonth() !== month - 1 ||
    value.getDate() !== date ||
    value.getHours() !== hours ||
    value.getMinutes() !== minutes
  ) return null;
  return value;
}

export function EventCreateDialog({
  mode,
  onClose,
  onEvent,
  onMentorRequest,
}: {
  mode: "mentors" | "meetups";
  onClose: () => void;
  onEvent: (event: EventCard) => void;
  onMentorRequest: (request: MentorRequest) => void;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const pending = useRef(false);
  const meetup = mode === "meetups";

  async function submit() {
    if (pending.current) return;
    const details = { title: title.trim(), description: description.trim() };
    if (!details.title || !details.description) {
      setError("Enter a title and description.");
      return;
    }

    pending.current = true;
    setSaving(true);
    setError(undefined);
    try {
      if (meetup) {
        const startsAt = localDateTime(date, startTime);
        const endsAt = localDateTime(date, endTime);
        if (!startsAt || !endsAt || startsAt >= endsAt || !location.trim()) {
          setError("Enter a valid date, start and end times, and a place or link. End time must be after start time.");
          return;
        }
        onEvent(await eventsService.createMeetup({
          ...details,
          location: location.trim(),
          startsAt: startsAt.toISOString(),
          endsAt: endsAt.toISOString(),
        }));
      } else {
        onMentorRequest(await eventsService.createMentorRequest(details));
      }
      onClose();
    } catch (requestError) {
      setError(getEventsError(requestError).message);
    } finally {
      pending.current = false;
      setSaving(false);
    }
  }

  return (
    <EventDialog title={meetup ? "Create meetup" : "Request help"} onClose={() => {
      if (!pending.current) onClose();
    }}>
      <ScrollView keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>{meetup ? "Title" : "Topic"}</Text>
        <Input accessibilityLabel={meetup ? "Title" : "Topic"} value={title} onChangeText={setTitle} maxLength={120} editable={!saving} />
        <Text style={styles.label}>Description</Text>
        <Input accessibilityLabel="Description" value={description} onChangeText={setDescription} maxLength={2000} multiline style={styles.descriptionInput} editable={!saving} />
        {meetup && (
          <>
            <Text style={styles.label}>Date (YYYY-MM-DD)</Text>
            <Input accessibilityLabel="Date, YYYY-MM-DD" placeholder="2026-12-20" value={date} onChangeText={setDate} editable={!saving} />
            <View style={styles.timeRow}>
              <View style={styles.timeField}>
                <Text style={styles.label}>Starts (HH:MM)</Text>
                <Input accessibilityLabel="Start time, HH:MM" placeholder="14:00" value={startTime} onChangeText={setStartTime} editable={!saving} />
              </View>
              <View style={styles.timeField}>
                <Text style={styles.label}>Ends (HH:MM)</Text>
                <Input accessibilityLabel="End time, HH:MM" placeholder="15:00" value={endTime} onChangeText={setEndTime} editable={!saving} />
              </View>
            </View>
            <Text style={styles.label}>Place or link</Text>
            <Input accessibilityLabel="Place or link" value={location} onChangeText={setLocation} maxLength={300} editable={!saving} />
          </>
        )}
        {error && <Text style={styles.error} accessibilityRole="alert">{error}</Text>}
        <Button accessibilityRole="button" disabled={saving} onPress={submit}>
          {saving ? "Publishing…" : "Publish"}
        </Button>
      </ScrollView>
    </EventDialog>
  );
}

export function MentorThreadDialog({
  request,
  onClose,
  onUpdate,
}: {
  request: MentorRequest;
  onClose: () => void;
  onUpdate: (request: MentorRequest) => void;
}) {
  const [messages, setMessages] = useState<MentorMessage[]>();
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const pending = useRef(false);

  const run = useCallback(async (action: () => Promise<void>) => {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError(undefined);
    try {
      await action();
    } catch (requestError) {
      setError(getEventsError(requestError).message);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }, []);

  const loadThread = useCallback(async () => {
    await Promise.all([
      eventsService.getMentorMessages(request.id).then(setMessages),
      eventsService.getMentorRequests().then((requests) => {
        const updated = requests.find(({ id }) => id === request.id);
        if (updated) onUpdate(updated);
      }, () => undefined),
    ]);
  }, [onUpdate, request.id]);

  const refresh = useCallback(() => run(loadThread), [loadThread, run]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  function send() {
    return run(async () => {
      const message = await eventsService.sendMentorMessage(request.id, draft.trim());
      setMessages((current) => [...(current ?? []), message]);
      setDraft("");
      try {
        await loadThread();
      } catch {
        setError("Message sent. Could not refresh the conversation.");
      }
    });
  }

  function complete() {
    return run(async () => onUpdate(await eventsService.changeMentorRequest(request.id, "complete")));
  }

  return (
    <EventDialog title={request.title} onClose={onClose}>
      <View style={styles.heading}>
        <Text style={styles.label}>{request.status === "completed" ? "Completed" : "Private messages"}</Text>
        <Pressable onPress={refresh} disabled={busy} accessibilityRole="button">
          <Text style={styles.link}>Refresh</Text>
        </Pressable>
      </View>
      <ScrollView style={styles.thread} contentContainerStyle={styles.messages} keyboardShouldPersistTaps="handled">
        {busy && !messages && <ActivityIndicator color="#003C7D" />}
        {messages?.length === 0 && <Text style={styles.label}>No messages yet.</Text>}
        {messages?.map((message) => (
          <View key={message.id} style={[styles.message, message.isMine && styles.ownMessage]}>
            <Text style={styles.messageAuthor}>
              {message.isMine ? "You" : message.authorName} · {new Date(message.createdAt).toLocaleString("en-GB")}
            </Text>
            <Text style={styles.messageBody}>{message.text}</Text>
          </View>
        ))}
      </ScrollView>
      {error && <Text style={styles.error} accessibilityRole="alert">{error}</Text>}
      {request.status === "assigned" && (
        <View>
          <Input accessibilityLabel="Message" placeholder="Write a message" value={draft} onChangeText={setDraft} maxLength={2000} editable={!busy} multiline />
          <Button accessibilityRole="button" disabled={busy || !draft.trim()} onPress={send}>Send</Button>
          {request.isAuthor && (
            <Button accessibilityRole="button" disabled={busy} onPress={complete}>Confirm help received</Button>
          )}
        </View>
      )}
    </EventDialog>
  );
}

const styles = StyleSheet.create({
  dialog: { flex: 1, backgroundColor: "#F6F5F0", paddingHorizontal: 20 },
  heading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 16 },
  title: { flex: 1, fontFamily: "Onest_700Bold", fontSize: 24, color: "#17161A" },
  label: { fontFamily: "Onest_600SemiBold", color: "#363940", marginBottom: 5 },
  descriptionInput: { height: 96 },
  timeRow: { flexDirection: "row", gap: 8 },
  timeField: { flex: 1 },
  error: { color: "#9A2D2D", fontFamily: "Onest_600SemiBold", marginBottom: 12 },
  link: { color: "#003C7D", fontFamily: "Onest_700Bold", paddingVertical: 6 },
  thread: { flex: 1, marginBottom: 12 },
  messages: { gap: 8 },
  message: { alignSelf: "flex-start", maxWidth: "88%", borderRadius: 10, padding: 10, backgroundColor: "#FFFFFF" },
  ownMessage: { alignSelf: "flex-end", backgroundColor: "#D2E5FA" },
  messageAuthor: { fontFamily: "Onest_600SemiBold", color: "#535C6D", fontSize: 12, marginBottom: 4 },
  messageBody: { fontFamily: "Onest_400Regular", color: "#17161A", fontSize: 15 },
});
