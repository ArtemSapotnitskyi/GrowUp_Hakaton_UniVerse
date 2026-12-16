import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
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
import { Plus, RefreshCw } from "lucide-react-native";
import HeaderBar from "@/components/ui/HeaderBar/HeaderBar";
import { useNotification } from "@/components/ui/NotificationBanner/NotificationContext";
import { authService } from "@/services/auth.service";
import { eventsService, getEventsError } from "@/services/events.service";
import { userStorage } from "@/services/storage/userStorage";
import { useUserCoins } from "@/shared/hooks/useUserCoins";
import EventCreateModal from "../components/EventCreateModal";
import EventListingCard from "../components/EventListingCard";
import EventTabs from "../components/EventTabs";
import MentorListingCard from "../components/MentorListingCard";
import MentorThreadModal from "../components/MentorThreadModal";
import {
  EVENT_TABS,
  type CreateModalMode,
  type EventCard,
  type EventTabId,
  type MentorRequest,
  type Participation,
} from "../types";
import {
  parseServerOffset,
  upsertEvent,
  upsertMentorRequest,
} from "../utils/eventHelpers";

export default function EventScreen() {
  const { coins, setCoins } = useUserCoins();
  const { showNotification } = useNotification();

  const [tab, setTab] = useState<EventTabId>("students");
  const [events, setEvents] = useState<EventCard[]>([]);
  const [requests, setRequests] = useState<MentorRequest[]>([]);
  const [listErrors, setListErrors] = useState<{
    events?: string;
    mentors?: string;
  }>({});

  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pendingEventId, setPendingEventId] = useState<string | null>(null);
  const [pendingRequestId, setPendingRequestId] = useState<string | null>(null);

  const [createMode, setCreateMode] = useState<CreateModalMode | null>(null);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);

  const [isFocused, setIsFocused] = useState(false);
  const [clock, setClock] = useState(() => Date.now());
  const [serverOffset, setServerOffset] = useState(0);

  const isLoadingRef = useRef(false);
  const mutatingIdsRef = useRef(new Set<string>());

  const syncClock = useCallback(
    (serverTime: string, receivedAt = Date.now()) => {
      const offset = parseServerOffset(serverTime, receivedAt);
      if (offset !== null) {
        setServerOffset(offset);
      }
      setClock(Date.now());
    },
    [],
  );

  const syncEventsData = useCallback(
    async (options?: { silent?: boolean; isActive?: () => boolean }) => {
      if (isLoadingRef.current) return;
      isLoadingRef.current = true;

      const canUpdate = () => (options?.isActive ? options.isActive() : true);
      if (!options?.silent) {
        setIsInitialLoading((prev) => prev);
      }

      try {
        const [listed, mentorList, profile] = await Promise.allSettled([
          eventsService
            .getAll()
            .then((result) => ({ ...result, receivedAt: Date.now() })),
          eventsService.getMentorRequests(),
          authService.getMe(),
        ]);

        if (!canUpdate()) return;

        if (listed.status === "fulfilled") {
          setEvents(listed.value.events);
          syncClock(listed.value.serverTime, listed.value.receivedAt);
        }

        if (mentorList.status === "fulfilled") {
          setRequests(mentorList.value);
        }

        if (profile.status === "fulfilled") {
          setCoins(profile.value.coinsBalance);
        }

        setListErrors({
          events:
            listed.status === "rejected"
              ? getEventsError(listed.reason).message
              : undefined,
          mentors:
            mentorList.status === "rejected"
              ? getEventsError(mentorList.reason).message
              : undefined,
        });
      } finally {
        isLoadingRef.current = false;
        if (canUpdate()) {
          setIsInitialLoading(false);
        }
      }
    },
    [setCoins, syncClock],
  );

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setIsFocused(true);
      setClock(Date.now());
      void syncEventsData({ isActive: () => active });

      return () => {
        active = false;
        setIsFocused(false);
      };
    }, [syncEventsData]),
  );

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await syncEventsData({ silent: true });
    } finally {
      setIsRefreshing(false);
    }
  }, [syncEventsData]);

  const serverNow = clock + serverOffset;
  const isMentorsTab = tab === "mentors";

  const displayedEvents = useMemo(
    () => events.filter((event) => event.category === tab),
    [events, tab],
  );

  const hasActiveCooldown = useMemo(() => {
    if (isMentorsTab) return false;
    return displayedEvents.some((event) => {
      if (event.isJoined || !event.canJoinAt) return false;
      const canJoinMs = Date.parse(event.canJoinAt);
      return Number.isFinite(canJoinMs) && canJoinMs > serverNow;
    });
  }, [displayedEvents, isMentorsTab, serverNow]);

  // Tick every 1s only when a visible cooldown countdown is running; otherwise every 30s
  useEffect(() => {
    if (!isFocused || isMentorsTab) return;
    const intervalMs = hasActiveCooldown ? 1000 : 30_000;
    const timer = setInterval(() => setClock(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [hasActiveCooldown, isFocused, isMentorsTab]);

  const applyParticipation = useCallback(
    async (eventId: string, participation: Participation) => {
      const { serverTime, coinsBalance, ...attendance } = participation;
      syncClock(serverTime);
      setEvents((current) =>
        current.map((item) =>
          item.id === eventId ? { ...item, ...attendance } : item,
        ),
      );
      setCoins(coinsBalance);

      try {
        await userStorage.updateCoins(coinsBalance);
      } catch {
        showNotification({
          title: "Balance sync notice",
          message:
            "Participation updated, but your balance could not be cached on this device.",
          variant: "warning",
        });
      }
    },
    [setCoins, showNotification, syncClock],
  );

  const handleToggleParticipation = useCallback(
    async (event: EventCard) => {
      if (mutatingIdsRef.current.has(event.id)) return;
      mutatingIdsRef.current.add(event.id);
      setPendingEventId(event.id);

      try {
        const participation = event.isJoined
          ? await eventsService.cancel(event.id, event.participationVersion)
          : await eventsService.join(event.id);

        await applyParticipation(event.id, participation);

        showNotification({
          title: event.isJoined ? "Participation cancelled" : "You're in!",
          message: event.isJoined
            ? `You left "${event.title}".`
            : `Joined "${event.title}".`,
          variant: event.isJoined ? "info" : "success",
        });
      } catch (err) {
        const parsed = getEventsError(err);
        if (parsed.participation) {
          await applyParticipation(event.id, parsed.participation);
        }
        showNotification({
          title: "Action failed",
          message: parsed.message,
          variant: "error",
        });
      } finally {
        mutatingIdsRef.current.delete(event.id);
        setPendingEventId((current) => (current === event.id ? null : current));
      }
    },
    [applyParticipation, showNotification],
  );

  const handleUpsertMentorRequest = useCallback((updated: MentorRequest) => {
    setRequests((current) => upsertMentorRequest(current, updated));
  }, []);

  const handleAcceptRequest = useCallback(
    async (id: string) => {
      if (mutatingIdsRef.current.has(id)) return;
      mutatingIdsRef.current.add(id);
      setPendingRequestId(id);

      try {
        const updated = await eventsService.changeMentorRequest(id, "accept");
        handleUpsertMentorRequest(updated);
        setActiveThreadId(updated.id);
      } catch (err) {
        const parsed = getEventsError(err);
        if (parsed.status === 404) {
          setRequests((current) => current.filter((item) => item.id !== id));
          showNotification({
            title: "Request unavailable",
            message: "This help request is no longer available.",
            variant: "warning",
          });
        } else {
          showNotification({
            title: "Could not accept request",
            message: parsed.message,
            variant: "error",
          });
        }
      } finally {
        mutatingIdsRef.current.delete(id);
        setPendingRequestId((current) => (current === id ? null : current));
      }
    },
    [handleUpsertMentorRequest, showNotification],
  );

  const handleEventCreated = useCallback(
    (created: EventCard) => {
      setEvents((current) => upsertEvent(current, created));
      showNotification({
        title: "Meetup published",
        message: `"${created.title}" is now visible to students.`,
        variant: "success",
      });
    },
    [showNotification],
  );

  const handleMentorRequestCreated = useCallback(
    (created: MentorRequest) => {
      handleUpsertMentorRequest(created);
      showNotification({
        title: "Request published",
        message: "Other students can now offer help.",
        variant: "success",
      });
    },
    [handleUpsertMentorRequest, showNotification],
  );

  const handleRefreshCoins = useCallback(async () => {
    try {
      const profile = await authService.getMe();
      setCoins(profile.coinsBalance);
    } catch {
      // Keep last known coins if offline
    }
  }, [setCoins]);

  const activeTabConfig =
    EVENT_TABS.find((item) => item.id === tab) ?? EVENT_TABS[0];
  const currentListError = isMentorsTab
    ? listErrors.mentors
    : listErrors.events;
  const isEmpty = isMentorsTab
    ? requests.length === 0
    : displayedEvents.length === 0;
  const activeThread = useMemo(
    () => requests.find((item) => item.id === activeThreadId) ?? null,
    [activeThreadId, requests],
  );

  return (
    <View style={styles.root}>
      <HeaderBar title="Events" coins={coins} />
      <EventTabs activeTab={tab} onChange={setTab} />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor="#003C7D"
          />
        }
      >
        {tab !== "students" && (
          <Pressable
            onPress={() => setCreateMode(tab)}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.createBtn,
              pressed && styles.pressed,
            ]}
          >
            <Plus size={18} color="#FFFFFF" strokeWidth={2.5} />
            <Text style={styles.createBtnText}>
              {isMentorsTab ? "Request help" : "Create meetup"}
            </Text>
          </Pressable>
        )}

        {currentListError && (
          <View style={styles.errorCard} accessibilityRole="alert">
            <Text style={styles.errorTitle}>Could not load {tab}</Text>
            <Text style={styles.errorMessage}>{currentListError}</Text>
            <Pressable
              onPress={handleRefresh}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.retryBtn,
                pressed && styles.pressed,
              ]}
            >
              <RefreshCw size={15} color="#003C7D" strokeWidth={2.2} />
              <Text style={styles.retryBtnText}>Try again</Text>
            </Pressable>
          </View>
        )}

        {isInitialLoading && (
          <ActivityIndicator color="#003C7D" style={styles.loader} />
        )}

        {!isInitialLoading && !currentListError && isEmpty && (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>{activeTabConfig.emptyTitle}</Text>
            <Text style={styles.emptySubtitle}>
              {activeTabConfig.emptySubtitle}
            </Text>
          </View>
        )}

        {isMentorsTab
          ? requests.map((request) => (
              <MentorListingCard
                key={request.id}
                request={request}
                isPending={pendingRequestId === request.id}
                onAccept={handleAcceptRequest}
                onOpenThread={setActiveThreadId}
              />
            ))
          : displayedEvents.map((event) => (
              <EventListingCard
                key={event.id}
                event={event}
                serverNow={serverNow}
                isPending={pendingEventId === event.id}
                onToggleParticipation={handleToggleParticipation}
              />
            ))}
      </ScrollView>

      <EventCreateModal
        visible={Boolean(createMode)}
        mode={createMode}
        onClose={() => setCreateMode(null)}
        onEventCreated={handleEventCreated}
        onMentorRequestCreated={handleMentorRequestCreated}
      />

      <MentorThreadModal
        visible={Boolean(activeThread)}
        request={activeThread}
        onClose={() => setActiveThreadId(null)}
        onUpdate={handleUpsertMentorRequest}
        onCompleted={handleRefreshCoins}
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
    paddingTop: 14,
    paddingBottom: 28,
    gap: 12,
    flexGrow: 1,
  },
  createBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 48,
    borderRadius: 16,
    backgroundColor: "#003C7D",
  },
  createBtnText: {
    fontFamily: "Onest_700Bold",
    fontSize: 15,
    color: "#FFFFFF",
  },
  loader: {
    marginTop: 32,
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#EAE7E0",
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: "center",
    gap: 6,
  },
  emptyTitle: {
    fontFamily: "Onest_700Bold",
    fontSize: 16,
    color: "#17161A",
    textAlign: "center",
  },
  emptySubtitle: {
    fontFamily: "Onest_400Regular",
    fontSize: 13.5,
    lineHeight: 19,
    color: "#6B665F",
    textAlign: "center",
  },
  errorCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#F5D0D0",
    padding: 16,
    gap: 6,
  },
  errorTitle: {
    fontFamily: "Onest_700Bold",
    fontSize: 15,
    color: "#B91C1C",
  },
  errorMessage: {
    fontFamily: "Onest_400Regular",
    fontSize: 13.5,
    lineHeight: 19,
    color: "#5F5A55",
  },
  retryBtn: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 6,
    backgroundColor: "#EAF1FA",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  retryBtnText: {
    fontFamily: "Onest_700Bold",
    fontSize: 13.5,
    color: "#003C7D",
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },
});
