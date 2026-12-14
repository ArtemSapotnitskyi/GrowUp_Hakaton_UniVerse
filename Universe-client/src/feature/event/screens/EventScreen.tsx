import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect } from "expo-router";
import Button from "@/components/ui/Button/Button";
import HeaderBar from "@/components/ui/HeaderBar/HeaderBar";
import { authService } from "@/services/auth.service";
import {
  eventsService,
  getEventsError,
  type EventCard,
  type MentorRequest,
  type Participation,
} from "@/services/events.service";
import { userStorage } from "@/services/storage/userStorage";
import { useUserCoins } from "@/shared/hooks/useUserCoins";
import { EventListingCard, MentorListingCard } from "../components/EventCards";
import { EventCreateDialog, MentorThreadDialog } from "../components/EventDialogs";

const TABS = [
  { id: "students", label: "Students", empty: "No university events yet." },
  { id: "mentors", label: "Mentors", empty: "No help requests yet." },
  { id: "meetups", label: "Meetups", empty: "No meetups yet." },
] as const;

type Tab = (typeof TABS)[number]["id"];

function upsertRequest(requests: MentorRequest[], updated: MentorRequest) {
  if (!requests.some((request) => request.id === updated.id)) return [updated, ...requests];
  return requests.map((request) => request.id === updated.id ? updated : request);
}

export default function EventScreen() {
  const { coins, setCoins } = useUserCoins();
  const [tab, setTab] = useState<Tab>("students");
  const [events, setEvents] = useState<EventCard[]>([]);
  const [requests, setRequests] = useState<MentorRequest[]>([]);
  const [errors, setErrors] = useState<{ events?: string; mentors?: string }>({});
  const [actionError, setActionError] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [mutating, setMutating] = useState(false);
  const [isFocused, setFocused] = useState(false);
  const [create, setCreate] = useState<"mentors" | "meetups">();
  const [threadId, setThreadId] = useState<string>();
  const [clock, setClock] = useState(() => Date.now());
  const [serverOffset, setServerOffset] = useState(0);
  const pending = useRef(false);

  const syncClock = useCallback((serverTime: string, receivedAt = Date.now()) => {
    setServerOffset(Date.parse(serverTime) - receivedAt);
    setClock(Date.now());
  }, []);

  const load = useCallback(async () => {
    if (pending.current) return;
    pending.current = true;
    setLoading(true);
    setActionError(undefined);
    const [listed, mentorList, profile] = await Promise.allSettled([
      eventsService.getAll().then((result) => ({ ...result, receivedAt: Date.now() })),
      eventsService.getMentorRequests(),
      authService.getMe(),
    ]);

    if (listed.status === "fulfilled") {
      setEvents(listed.value.events);
      syncClock(listed.value.serverTime, listed.value.receivedAt);
    }
    if (mentorList.status === "fulfilled") setRequests(mentorList.value);
    if (profile.status === "fulfilled") setCoins(profile.value.coinsBalance);
    setErrors({
      events: listed.status === "rejected" ? getEventsError(listed.reason).message : undefined,
      mentors: mentorList.status === "rejected" ? getEventsError(mentorList.reason).message : undefined,
    });
    setLoaded(true);
    setLoading(false);
    pending.current = false;
  }, [setCoins, syncClock]);

  useFocusEffect(useCallback(() => {
    setFocused(true);
    setClock(Date.now());
    void load();
    return () => setFocused(false);
  }, [load]));

  const serverNow = clock + serverOffset;
  useEffect(() => {
    if (!isFocused) return;
    const timer = setInterval(() => setClock(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [isFocused]);

  async function applyParticipation(id: string, participation: Participation) {
    const { serverTime, coinsBalance, ...attendance } = participation;
    syncClock(serverTime);
    setEvents((current) => current.map((event) => event.id === id ? { ...event, ...attendance } : event));
    setCoins(coinsBalance);
    try {
      await userStorage.updateCoins(coinsBalance);
    } catch {
      setActionError("Participation updated. The balance could not be saved on this device.");
    }
  }

  async function changeParticipation(event: EventCard) {
    if (pending.current) return;
    pending.current = true;
    setMutating(true);
    setActionError(undefined);
    try {
      const participation = event.isJoined
        ? await eventsService.cancel(event.id, event.participationVersion)
        : await eventsService.join(event.id);
      await applyParticipation(event.id, participation);
    } catch (requestError) {
      const error = getEventsError(requestError);
      if (error.participation) await applyParticipation(event.id, error.participation);
      setActionError(error.message);
    } finally {
      pending.current = false;
      setMutating(false);
    }
  }

  const updateMentorRequest = useCallback((request: MentorRequest) => {
    setRequests((current) => upsertRequest(current, request));
  }, []);

  async function acceptRequest(id: string) {
    if (pending.current) return;
    pending.current = true;
    setMutating(true);
    setActionError(undefined);
    try {
      const request = await eventsService.changeMentorRequest(id, "accept");
      updateMentorRequest(request);
      setThreadId(request.id);
    } catch (requestError) {
      const error = getEventsError(requestError);
      if (error.status === 404) {
        setRequests((current) => current.filter((request) => request.id !== id));
        setActionError("This help request is no longer available.");
      } else {
        setActionError(error.message);
      }
    } finally {
      pending.current = false;
      setMutating(false);
    }
  }

  const isMentors = tab === "mentors";
  const displayedEvents = events.filter((event) => event.category === tab);
  const empty = isMentors ? requests.length === 0 : displayedEvents.length === 0;
  const listError = isMentors ? errors.mentors : errors.events;
  const activeThread = requests.find((request) => request.id === threadId);
  const busy = loading || mutating;

  return (
    <View style={styles.root}>
      <HeaderBar title="Events" coins={coins} />
      <View style={styles.tabs} accessibilityRole="tablist">
        {TABS.map(({ id, label }) => (
          <Pressable
            key={id}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === id }}
            onPress={() => {
              setTab(id);
              setActionError(undefined);
            }}
            style={[styles.tab, tab === id && styles.activeTab]}
          >
            <Text style={[styles.tabLabel, tab === id && styles.activeLabel]}>{label}</Text>
          </Pressable>
        ))}
      </View>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={loading && loaded} onRefresh={load} />}
      >
        {tab !== "students" && (
          <Button accessibilityRole="button" disabled={busy} style={styles.createButton} onPress={() => setCreate(tab)}>
            {isMentors ? "Request help" : "Create meetup"}
          </Button>
        )}
        {actionError && <Text style={styles.error} accessibilityRole="alert">{actionError}</Text>}
        {listError && (
          <View>
            <Text style={styles.error} accessibilityRole="alert">{listError}</Text>
            <Button accessibilityRole="button" disabled={busy} onPress={load}>Try again</Button>
          </View>
        )}
        {!loaded && loading && <ActivityIndicator color="#003C7D" style={styles.loading} />}
        {loaded && !loading && !listError && empty && (
          <Text style={styles.empty}>{TABS.find(({ id }) => id === tab)?.empty}</Text>
        )}
        {isMentors
          ? requests.map((request) => (
            <MentorListingCard
              key={request.id}
              request={request}
              disabled={busy}
              onHelp={() => acceptRequest(request.id)}
              onThread={() => setThreadId(request.id)}
            />
          ))
          : displayedEvents.map((event) => (
            <EventListingCard
              key={event.id}
              event={event}
              serverNow={serverNow}
              disabled={busy}
              onParticipation={() => changeParticipation(event)}
            />
          ))}
      </ScrollView>
      {create && (
        <EventCreateDialog
          mode={create}
          onClose={() => setCreate(undefined)}
          onEvent={(event) => setEvents((current) => [...current, event].sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt)))}
          onMentorRequest={updateMentorRequest}
        />
      )}
      {activeThread && (
        <MentorThreadDialog
          key={activeThread.id}
          request={activeThread}
          onClose={() => setThreadId(undefined)}
          onUpdate={updateMentorRequest}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F6F5F0" },
  tabs: { flexDirection: "row", marginHorizontal: 20, borderBottomWidth: 1, borderBottomColor: "#DFE0E4" },
  tab: { flex: 1, alignItems: "center", paddingVertical: 11, borderBottomWidth: 2, borderBottomColor: "transparent" },
  activeTab: { borderBottomColor: "#003C7D" },
  tabLabel: { fontFamily: "Onest_600SemiBold", color: "#535C6D", fontSize: 15 },
  activeLabel: { fontFamily: "Onest_700Bold", color: "#003C7D" },
  content: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 24, gap: 12, flexGrow: 1 },
  createButton: { marginBottom: 2 },
  loading: { marginTop: 24 },
  empty: { color: "#535C6D", fontFamily: "Onest_400Regular", paddingVertical: 20, textAlign: "center" },
  error: { color: "#9A2D2D", fontFamily: "Onest_600SemiBold", marginBottom: 8 },
});
