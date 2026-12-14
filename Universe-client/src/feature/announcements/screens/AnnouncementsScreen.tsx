import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import Svg, { Path } from "react-native-svg";
import { announcementsService } from "@/services/announcements.service";
import AnnouncementDetailModal from "../components/AnnouncementDetailModal";
import {
  AnnouncementCategory,
  AnnouncementFilterTab,
  CampusAnnouncement,
} from "../types";

const BackIcon = () => (
  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
    <Path
      d="M15 6L9 12L15 18"
      stroke="#17161A"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const MegaphoneIcon = ({ color = "#A15C00" }: { color?: string }) => (
  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
    <Path
      d="M4.2 11.1L18.6 6.4C19.2 6.2 19.8 6.6 19.8 7.3V15.8C19.8 16.5 19.2 16.9 18.6 16.8L4.2 13.9C3.6 13.8 3.2 13.2 3.2 12.5C3.2 11.8 3.6 11.3 4.2 11.1Z"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M7.2 14.5C7.2 16.8 8.3 18.2 9.6 18.2C10.9 18.2 11.8 17 11.8 15.4"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const CATEGORY_META: Record<
  AnnouncementCategory,
  {
    bg: string;
    color: string;
    label: string;
    icon?: keyof typeof Feather.glyphMap;
  }
> = {
  urgent: { bg: "#FCEFD9", color: "#A15C00", label: "Alert" },
  academic: {
    bg: "#EBF3FC",
    color: "#003C7D",
    label: "Academic",
    icon: "book-open",
  },
  campus: {
    bg: "#F5E6EA",
    color: "#8A1C33",
    label: "Campus",
    icon: "calendar",
  },
  services: {
    bg: "#E8F5EC",
    color: "#1E6B3A",
    label: "Services",
    icon: "compass",
  },
};

const TABS: { key: AnnouncementFilterTab; label: string }[] = [
  { key: "all", label: "All" },
  { key: "urgent", label: "Alerts" },
  { key: "academic", label: "Academic" },
  { key: "campus", label: "Campus" },
];

export default function AnnouncementsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const hasLoadedRef = useRef(false);

  const [activeTab, setActiveTab] = useState<AnnouncementFilterTab>("all");
  const [announcements, setAnnouncements] = useState<CampusAnnouncement[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAnnouncements = useCallback(
    async (options?: { showSpinner?: boolean; isActive?: () => boolean }) => {
      const canUpdate = () => (options?.isActive ? options.isActive() : true);

      if (options?.showSpinner) setIsLoading(true);
      setError(null);

      try {
        const data = await announcementsService.getAll("all");
        if (!canUpdate()) return;
        setAnnouncements(data.items);
        hasLoadedRef.current = true;
      } catch (err) {
        console.warn("Failed to load announcements:", err);
        if (!canUpdate()) return;
        setError("Couldn't load campus news. Pull down or tap retry.");
      } finally {
        if (!canUpdate()) return;
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [],
  );

  useFocusEffect(
    useCallback(() => {
      let active = true;
      loadAnnouncements({
        showSpinner: !hasLoadedRef.current,
        isActive: () => active,
      });

      return () => {
        active = false;
      };
    }, [loadAnnouncements]),
  );

  const handleRefresh = () => {
    setIsRefreshing(true);
    loadAnnouncements();
  };

  const selectedAnnouncement = useMemo(
    () => announcements.find((item) => item.id === selectedId) ?? null,
    [announcements, selectedId],
  );

  const unreadCount = useMemo(
    () => announcements.filter((item) => item.isUnread).length,
    [announcements],
  );

  const filteredItems = useMemo(() => {
    if (activeTab === "all") return announcements;
    if (activeTab === "campus") {
      return announcements.filter(
        (item) => item.category === "campus" || item.category === "services",
      );
    }
    return announcements.filter((item) => item.category === activeTab);
  }, [announcements, activeTab]);

  const handleOpenAnnouncement = (item: CampusAnnouncement) => {
    setSelectedId(item.id);

    if (item.isUnread) {
      setAnnouncements((prev) =>
        prev.map((a) => (a.id === item.id ? { ...a, isUnread: false } : a)),
      );

      announcementsService.markAsRead(item.id).catch((err) => {
        console.warn("Failed to mark announcement as read:", err);
      });
    }
  };

  const handleMarkAllRead = () => {
    setAnnouncements((prev) => prev.map((a) => ({ ...a, isUnread: false })));

    announcementsService.markAllAsRead().catch((err) => {
      console.warn("Failed to mark all announcements as read:", err);
    });
  };

  const handleOpenMap = (location: string) => {
    setSelectedId(null);
    router.navigate({
      pathname: "/(main)/map",
      params: { location },
    });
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
          <BackIcon />
        </Pressable>

        <Text style={styles.headerTitle}>News</Text>

        {unreadCount > 0 ? (
          <Pressable
            onPress={handleMarkAllRead}
            accessibilityRole="button"
            accessibilityLabel="Mark all announcements as read"
            style={({ pressed }) => [
              styles.unreadBtn,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.unreadBtnDot} />
            <Text style={styles.unreadBtnText}>{unreadCount} new</Text>
          </Pressable>
        ) : (
          <View style={styles.headerSpacer} />
        )}
      </View>

      {/* Underline Tab Bar (matching Events & Quests) */}
      <View style={styles.tabBar}>
        {TABS.map((tab) => {
          const isSelected = activeTab === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: isSelected }}
              style={styles.tabItem}
            >
              <Text
                style={[styles.tabLabel, isSelected && styles.tabLabelActive]}
              >
                {tab.label}
              </Text>
              {isSelected && <View style={styles.tabIndicator} />}
            </Pressable>
          );
        })}
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 20) + 16 },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor="#003C7D"
          />
        }
      >
        {isLoading ? (
          <View style={styles.emptyCard}>
            <ActivityIndicator size="small" color="#003C7D" />
            <Text style={styles.emptySubtitle}>Loading campus news...</Text>
          </View>
        ) : error ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Connection issue</Text>
            <Text style={styles.emptySubtitle}>{error}</Text>
            <Pressable
              onPress={() => loadAnnouncements({ showSpinner: true })}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.retryBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.retryBtnText}>Retry</Text>
            </Pressable>
          </View>
        ) : filteredItems.length > 0 ? (
          <View style={styles.listStack}>
            {filteredItems.map((item) => {
              const meta = CATEGORY_META[item.category] ?? CATEGORY_META.campus;

              return (
                <Pressable
                  key={item.id}
                  onPress={() => handleOpenAnnouncement(item)}
                  accessibilityRole="button"
                  accessibilityLabel={`${item.title}. ${item.subtitle}`}
                  style={({ pressed }) => [
                    styles.card,
                    pressed && styles.cardPressed,
                  ]}
                >
                  {/* Card Top Row */}
                  <View style={styles.cardTopRow}>
                    <View
                      style={[styles.catIconBox, { backgroundColor: meta.bg }]}
                    >
                      {item.category === "urgent" ? (
                        <MegaphoneIcon color={meta.color} />
                      ) : (
                        <Feather
                          name={meta.icon ?? "bell"}
                          size={20}
                          color={meta.color}
                        />
                      )}
                    </View>

                    <View style={styles.cardTitleWrap}>
                      <View style={styles.metaRow}>
                        <Text style={[styles.catText, { color: meta.color }]}>
                          {meta.label}
                        </Text>
                        <Text style={styles.dotSep}>·</Text>
                        <Text style={styles.timeText} numberOfLines={1}>
                          {item.publishedAt}
                        </Text>
                      </View>

                      <Text style={styles.cardTitle} numberOfLines={2}>
                        {item.title}
                      </Text>
                    </View>

                    {item.isUnread ? (
                      <View style={styles.unreadDot} />
                    ) : (
                      <Feather
                        name="chevron-right"
                        size={19}
                        color="#9A948C"
                        style={styles.chevron}
                      />
                    )}
                  </View>

                  {/* Preview Body */}
                  <Text style={styles.cardBody} numberOfLines={2}>
                    {item.body}
                  </Text>

                  <View style={styles.metaBox}>
                    <View style={styles.metaChip}>
                      <Feather name="shield" size={13} color="#5F5A55" />
                      <Text style={styles.metaChipText} numberOfLines={1}>
                        {item.department}
                      </Text>
                    </View>

                    {item.effectiveTime && (
                      <View style={styles.metaChip}>
                        <Feather name="clock" size={13} color="#003C7D" />
                        <Text style={styles.metaChipAccent} numberOfLines={1}>
                          {item.effectiveTime}
                        </Text>
                      </View>
                    )}
                  </View>
                </Pressable>
              );
            })}
          </View>
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No updates here</Text>
            <Text style={styles.emptySubtitle}>
              Campus announcements for this category will appear here as soon as
              they are posted.
            </Text>
          </View>
        )}
      </ScrollView>

      <AnnouncementDetailModal
        announcement={selectedAnnouncement}
        onClose={() => setSelectedId(null)}
        onOpenMap={handleOpenMap}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#F6F5F0",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#EFECE6",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontFamily: "Onest_800ExtraBold",
    fontSize: 24,
    letterSpacing: -0.5,
    color: "#17161A",
  },
  headerSpacer: {
    width: 40,
  },
  unreadBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#EBF3FC",
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
  },
  unreadBtnDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#003C7D",
  },
  unreadBtnText: {
    fontFamily: "Onest_700Bold",
    fontSize: 12.5,
    color: "#003C7D",
  },
  tabBar: {
    flexDirection: "row",
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E9E5DD",
    marginBottom: 4,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 11,
    position: "relative",
  },
  tabLabel: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 13.5,
    color: "#7C766F",
  },
  tabLabelActive: {
    fontFamily: "Onest_700Bold",
    color: "#003C7D",
  },
  tabIndicator: {
    position: "absolute",
    bottom: -1,
    left: 6,
    right: 6,
    height: 2.5,
    borderRadius: 999,
    backgroundColor: "#003C7D",
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  listStack: {
    gap: 12,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#ECE8E1",
    padding: 16,
    gap: 11,
    shadowColor: "#17161A",
    shadowOpacity: 0.025,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  cardPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  catIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitleWrap: {
    flex: 1,
    gap: 3,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  catText: {
    fontFamily: "Onest_700Bold",
    fontSize: 12,
  },
  dotSep: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 12,
    color: "#B4AEA5",
  },
  timeText: {
    fontFamily: "Onest_500Medium",
    fontSize: 12,
    color: "#7C766F",
  },
  cardTitle: {
    fontFamily: "Onest_700Bold",
    fontSize: 16,
    lineHeight: 21,
    letterSpacing: -0.25,
    color: "#17161A",
  },
  unreadDot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: "#8A1C33",
    marginTop: 6,
  },
  chevron: {
    marginTop: 3,
  },
  cardBody: {
    fontFamily: "Onest_400Regular",
    fontSize: 13.5,
    lineHeight: 19.5,
    color: "#5F5A55",
  },
  metaBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F6F5F0",
    borderRadius: 13,
    paddingVertical: 9,
    paddingHorizontal: 11,
    gap: 10,
  },
  metaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexShrink: 1,
  },
  metaChipText: {
    fontFamily: "Onest_500Medium",
    fontSize: 12.5,
    color: "#5F5A55",
  },
  metaChipAccent: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 12.5,
    color: "#003C7D",
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#ECE8E1",
    padding: 28,
    alignItems: "center",
    gap: 6,
  },
  emptyTitle: {
    fontFamily: "Onest_700Bold",
    fontSize: 17,
    color: "#17161A",
  },
  emptySubtitle: {
    fontFamily: "Onest_400Regular",
    fontSize: 13.5,
    lineHeight: 19,
    color: "#6B665F",
    textAlign: "center",
  },
  retryBtn: {
    marginTop: 8,
    backgroundColor: "#003C7D",
    paddingHorizontal: 20,
    height: 40,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  retryBtnText: {
    fontFamily: "Onest_700Bold",
    fontSize: 14,
    color: "#FFFFFF",
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.96 }],
  },
});
