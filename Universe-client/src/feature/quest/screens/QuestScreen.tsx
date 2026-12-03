import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import QrScannerModal from "../components/QrScannerModal";
import { QuestCategory, QuestItem, QuestTab } from "../types/index";

const INITIAL_QUESTS: QuestItem[] = [
  {
    id: "q-library-hunt",
    title: "Library Treasure Hunt",
    description:
      "Find and scan 3 marked books hidden across the reading halls.",
    category: "library",
    actionType: "qr",
    actionLabel: "Scan book",
    rewardCoins: 25,
    deadlineLabel: "Ends Friday",
    locationLabel: "Main Library · Floors 1–3",
    steps: [
      {
        id: "s1",
        label: "Classic Literature Shelf",
        locationHint: "Floor 1 · Quiet Zone A",
        completed: true,
      },
      {
        id: "s2",
        label: "Applied Mathematics Rack",
        locationHint: "Floor 2 · Desk Row 4",
        completed: true,
      },
      {
        id: "s3",
        label: "Architecture Archive",
        locationHint: "Floor 3 · North Window",
        completed: false,
      },
    ],
  },
  {
    id: "q-campus-tour",
    title: "Campus Explorer",
    description: "Scan QR plaques at three key student hubs around the campus.",
    category: "campus",
    actionType: "qr",
    actionLabel: "Scan spot",
    rewardCoins: 15,
    deadlineLabel: "3 days left",
    locationLabel: "Buildings A, B & BD",
    steps: [
      {
        id: "c1",
        label: "Innovation Lab Entrance",
        locationHint: "Building BD · Room 102",
        completed: true,
      },
      {
        id: "c2",
        label: "Student Union Lounge",
        locationHint: "Building A · Ground Floor",
        completed: false,
      },
      {
        id: "c3",
        label: "Botanical Courtyard Bench",
        locationHint: "Central Square · East Gate",
        completed: false,
      },
    ],
  },
  {
    id: "q-morning-checkin",
    title: "Early Bird Check-in",
    description:
      "Check in to your morning lecture before 08:30 to keep your streak.",
    category: "study",
    actionType: "checkin",
    actionLabel: "Check in",
    rewardCoins: 10,
    deadlineLabel: "Daily · Resets 00:00",
    locationLabel: "Aud. 310, Building BD",
    isDaily: true,
    steps: [
      {
        id: "d1",
        label: "Verify lecture attendance",
        locationHint: "Aud. 310 · Any morning class",
        completed: false,
      },
    ],
  },
  {
    id: "q-coffee-buddy",
    title: "Study Buddy Meet",
    description:
      "Meet a peer from another faculty at the campus café and scan together.",
    category: "social",
    actionType: "qr",
    actionLabel: "Scan peer",
    rewardCoins: 20,
    deadlineLabel: "Daily · Resets 00:00",
    locationLabel: "Campus Coffee Bar",
    isDaily: true,
    steps: [
      {
        id: "m1",
        label: "Scan peer QR code",
        locationHint: "Building C · Atrium Café",
        completed: true,
      },
      {
        id: "m2",
        label: "Confirm group study session",
        locationHint: "Any co-working table",
        completed: true,
      },
    ],
  },
  {
    id: "q-orientation-done",
    title: "First Week Orientation",
    description:
      "Visit the Deanery office and activate your digital student pass.",
    category: "campus",
    actionType: "checkin",
    actionLabel: "Done",
    rewardCoins: 30,
    deadlineLabel: "Completed",
    locationLabel: "Main Building · Deanery",
    claimed: true,
    steps: [
      {
        id: "o1",
        label: "Activate student ID",
        locationHint: "Deanery Desk 2",
        completed: true,
      },
      {
        id: "o2",
        label: "Connect to Campus Wi-Fi",
        locationHint: "Anywhere on campus",
        completed: true,
      },
    ],
  },
];

/* --- Inline SVG Icons --- */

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

const CoinIcon = ({ size = 18 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 22 22" fill="none">
    <Circle cx={11} cy={11} r={9.5} fill="#D09312" />
    <Circle
      cx={11}
      cy={11}
      r={5.3}
      fill="#D09312"
      stroke="#FBF0D4"
      strokeWidth={2}
    />
  </Svg>
);

const QrIcon = ({
  color = "#17161A",
  size = 16,
}: {
  color?: string;
  size?: number;
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect
      x={3}
      y={3}
      width={7}
      height={7}
      rx={1.5}
      stroke={color}
      strokeWidth={2}
    />
    <Rect
      x={14}
      y={3}
      width={7}
      height={7}
      rx={1.5}
      stroke={color}
      strokeWidth={2}
    />
    <Rect
      x={3}
      y={14}
      width={7}
      height={7}
      rx={1.5}
      stroke={color}
      strokeWidth={2}
    />
    <Path
      d="M14 14H17V17H14V14ZM18 18H21V21H18V18ZM14 20H16M20 14H21"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const CheckIcon = ({
  color = "#1E6B3A",
  size = 14,
}: {
  color?: string;
  size?: number;
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M5 12.5L9.5 17L19 7.5"
      stroke={color}
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const PinSmallIcon = ({ color = "#6B665F" }: { color?: string }) => (
  <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 21C12 21 18 15.6 18 10.5C18 7.19 15.31 4.5 12 4.5C8.69 4.5 6 7.19 6 10.5C6 15.6 12 21 12 21Z"
      stroke={color}
      strokeWidth={2}
      strokeLinejoin="round"
    />
    <Circle cx={12} cy={10.5} r={1.8} fill={color} />
  </Svg>
);

const ClockSmallIcon = ({ color = "#6B665F" }: { color?: string }) => (
  <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
    <Circle cx={12} cy={12} r={8.5} stroke={color} strokeWidth={2} />
    <Path
      d="M12 7.8V12L14.8 13.8"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const CATEGORY_META: Record<
  QuestCategory,
  { bg: string; color: string; label: string }
> = {
  library: { bg: "#D6E7FB", color: "#003C7D", label: "Library" },
  campus: { bg: "#FDF0DC", color: "#A95E08", label: "Campus" },
  study: { bg: "#EBF3FC", color: "#003C7D", label: "Daily" },
  social: { bg: "#F5E6EA", color: "#8A1C33", label: "Community" },
};

function CategoryIcon({ category }: { category: QuestCategory }) {
  const { color } = CATEGORY_META[category];

  switch (category) {
    case "library":
      return (
        <Svg width={21} height={21} viewBox="0 0 24 24" fill="none">
          <Path
            d="M4 6.5C4 5.4 4.9 4.5 6 4.5H10C11.1 4.5 12 5.4 12 6.5V19.5C12 18.7 11.3 18 10.5 18H5.5C4.7 18 4 17.3 4 16.5V6.5Z"
            stroke={color}
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <Path
            d="M20 6.5C20 5.4 19.1 4.5 18 4.5H14C12.9 4.5 12 5.4 12 6.5V19.5C12 18.7 12.7 18 13.5 18H18.5C19.3 18 20 17.3 20 16.5V6.5Z"
            stroke={color}
            strokeWidth={2}
            strokeLinejoin="round"
          />
        </Svg>
      );

    case "campus":
      return (
        <Svg width={21} height={21} viewBox="0 0 24 24" fill="none">
          <Path
            d="M3 7L9 4.5L15 7L21 4.5V17.5L15 20L9 17.5L3 20V7Z"
            stroke={color}
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <Path d="M9 4.5V17.5M15 7V20" stroke={color} strokeWidth={1.8} />
        </Svg>
      );

    case "study":
      return (
        <Svg width={21} height={21} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 3L14.2 9.4L20.5 11.5L14.2 13.6L12 20L9.8 13.6L3.5 11.5L9.8 9.4L12 3Z"
            stroke={color}
            strokeWidth={2}
            strokeLinejoin="round"
          />
        </Svg>
      );

    case "social":
      return (
        <Svg width={21} height={21} viewBox="0 0 24 24" fill="none">
          <Circle cx={9} cy={8.5} r={3} stroke={color} strokeWidth={2} />
          <Path
            d="M3.5 18.5C3.5 15.8 5.9 14 9 14C12.1 14 14.5 15.8 14.5 18.5"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
          />
          <Circle cx={16.5} cy={9.5} r={2.3} stroke={color} strokeWidth={1.8} />
          <Path
            d="M16 14.3C18.3 14.5 20.5 16 20.5 18.5"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
          />
        </Svg>
      );
  }
}

export default function QuestScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [activeTab, setActiveTab] = useState<QuestTab>("active");
  const [coins, setCoins] = useState(233);
  const [quests, setQuests] = useState<QuestItem[]>(INITIAL_QUESTS);
  const [scannerQuestId, setScannerQuestId] = useState<string | null>(null);

  const scannerQuest = useMemo(
    () => quests.find((q) => q.id === scannerQuestId) ?? null,
    [quests, scannerQuestId],
  );

  const completeNextStep = (questId: string) => {
    setQuests((prev) =>
      prev.map((q) => {
        if (q.id !== questId) return q;
        const firstPendingIdx = q.steps.findIndex((s) => !s.completed);
        if (firstPendingIdx === -1) return q;

        const updatedSteps = q.steps.map((step, idx) =>
          idx === firstPendingIdx ? { ...step, completed: true } : step,
        );
        return { ...q, steps: updatedSteps };
      }),
    );
  };

  const handleScanSuccess = (questId: string) => {
    completeNextStep(questId);
    setScannerQuestId(null);
  };

  const handleClaimReward = (questId: string) => {
    const target = quests.find((q) => q.id === questId);
    if (!target || target.claimed) return;

    setCoins((prev) => prev + target.rewardCoins);
    setQuests((prev) =>
      prev.map((q) => (q.id === questId ? { ...q, claimed: true } : q)),
    );
  };

  const handleQuestAction = (quest: QuestItem) => {
    const allDone = quest.steps.every((s) => s.completed);
    if (allDone) {
      if (!quest.claimed) handleClaimReward(quest.id);
      return;
    }

    if (quest.actionType === "qr") {
      setScannerQuestId(quest.id);
    } else {
      completeNextStep(quest.id);
    }
  };

  const visibleQuests = useMemo(() => {
    if (activeTab === "completed") {
      return quests.filter((q) => q.claimed);
    }
    if (activeTab === "daily") {
      return quests.filter((q) => q.isDaily && !q.claimed);
    }
    return quests.filter((q) => !q.claimed);
  }, [quests, activeTab]);

  const counts = useMemo(
    () => ({
      active: quests.filter((q) => !q.claimed).length,
      daily: quests.filter((q) => q.isDaily && !q.claimed).length,
      completed: quests.filter((q) => q.claimed).length,
    }),
    [quests],
  );

  const tabs: { key: QuestTab; label: string }[] = [
    { key: "active", label: `Active (${counts.active})` },
    { key: "daily", label: `Daily (${counts.daily})` },
    { key: "completed", label: `Completed (${counts.completed})` },
  ];

  const renderQuestCard = (quest: QuestItem) => {
    const meta = CATEGORY_META[quest.category];
    const done = quest.steps.filter((s) => s.completed).length;
    const total = quest.steps.length;
    const isReadyToClaim = done === total && !quest.claimed;
    const isClaimed = Boolean(quest.claimed);
    const nextStep = quest.steps.find((s) => !s.completed);

    return (
      <View key={quest.id} style={styles.card}>
        <View style={styles.cardTopRow}>
          <View style={[styles.catIconBox, { backgroundColor: meta.bg }]}>
            <CategoryIcon category={quest.category} />
          </View>

          <View style={styles.cardTitleWrap}>
            <Text style={styles.cardTitle} numberOfLines={1}>
              {quest.title}
            </Text>
            <Text style={styles.cardDescription} numberOfLines={2}>
              {quest.description}
            </Text>
          </View>

          <View style={styles.rewardPill}>
            <CoinIcon size={15} />
            <Text style={styles.rewardText}>+{quest.rewardCoins}</Text>
          </View>
        </View>

        <View style={styles.infoBox}>
          <View style={styles.infoRow}>
            <PinSmallIcon />
            <Text style={styles.infoText} numberOfLines={1}>
              {nextStep
                ? `${nextStep.label} · ${nextStep.locationHint}`
                : quest.locationLabel}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <ClockSmallIcon />
            <Text style={styles.infoSubText} numberOfLines={1}>
              {quest.deadlineLabel}
            </Text>
          </View>
        </View>

        <View style={styles.segmentTrack}>
          {quest.steps.map((step) => (
            <View
              key={step.id}
              style={[
                styles.segment,
                step.completed && styles.segmentDone,
                isClaimed && styles.segmentClaimed,
              ]}
            />
          ))}
        </View>

        <View style={styles.cardFooter}>
          <Text style={styles.progressText}>
            {isClaimed
              ? `${total} of ${total} completed`
              : isReadyToClaim
                ? "Ready to claim"
                : `${done} of ${total} completed`}
          </Text>

          {isClaimed ? (
            <View style={styles.claimedPill}>
              <CheckIcon color="#1E6B3A" size={14} />
              <Text style={styles.claimedPillText}>Claimed</Text>
            </View>
          ) : isReadyToClaim ? (
            <Pressable
              onPress={() => handleClaimReward(quest.id)}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.claimBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.claimBtnText}>
                Claim +{quest.rewardCoins}
              </Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={() => handleQuestAction(quest)}
              accessibilityRole="button"
              style={({ pressed }) => [
                quest.actionType === "qr" ? styles.scanBtn : styles.navyBtn,
                pressed && styles.pressed,
              ]}
            >
              {quest.actionType === "qr" && (
                <QrIcon color="#17161A" size={15} />
              )}
              <Text
                style={
                  quest.actionType === "qr"
                    ? styles.scanBtnText
                    : styles.navyBtnText
                }
              >
                {quest.actionLabel}
              </Text>
            </Pressable>
          )}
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
          <BackIcon />
        </Pressable>

        <Text style={styles.headerTitle}>Quests</Text>

        <View style={styles.balancePill}>
          <CoinIcon size={18} />
          <Text style={styles.balanceText}>{coins}</Text>
        </View>
      </View>

      {/* Underline Tab Bar */}
      <View style={styles.tabBar}>
        {tabs.map((tab) => {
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
      >
        {visibleQuests.length > 0 ? (
          <View style={styles.listStack}>
            {visibleQuests.map(renderQuestCard)}
          </View>
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>All caught up</Text>
            <Text style={styles.emptySubtitle}>
              {activeTab === "completed"
                ? "Finish active campus quests and claim rewards to see them here."
                : "New daily and campus quests appear every morning."}
            </Text>
          </View>
        )}
      </ScrollView>

      <QrScannerModal
        visible={Boolean(scannerQuest)}
        quest={scannerQuest}
        onScanSuccess={handleScanSuccess}
        onClose={() => setScannerQuestId(null)}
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
  balancePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FBF0D4",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  balanceText: {
    fontFamily: "Onest_800ExtraBold",
    fontSize: 15,
    color: "#6D4900",
    fontVariant: ["tabular-nums"],
  },

  /* Tabs */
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

  /* Uniform White Quest Cards */
  listStack: {
    gap: 12,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#ECE8E1",
    padding: 16,
    gap: 13,
    shadowColor: "#17161A",
    shadowOpacity: 0.025,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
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
  cardTitle: {
    fontFamily: "Onest_700Bold",
    fontSize: 16.5,
    color: "#17161A",
    letterSpacing: -0.25,
  },
  cardDescription: {
    fontFamily: "Onest_400Regular",
    fontSize: 13,
    lineHeight: 18,
    color: "#6B665F",
  },
  rewardPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#FBF0D4",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
  },
  rewardText: {
    fontFamily: "Onest_700Bold",
    fontSize: 13,
    color: "#6D4900",
    fontVariant: ["tabular-nums"],
  },
  infoBox: {
    backgroundColor: "#F6F5F0",
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 6,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  infoText: {
    flex: 1,
    fontFamily: "Onest_600SemiBold",
    fontSize: 12.5,
    color: "#17161A",
  },
  infoSubText: {
    flex: 1,
    fontFamily: "Onest_400Regular",
    fontSize: 12.5,
    color: "#6B665F",
  },
  segmentTrack: {
    flexDirection: "row",
    gap: 6,
  },
  segment: {
    flex: 1,
    height: 6,
    borderRadius: 999,
    backgroundColor: "#EAE6DE",
  },
  segmentDone: {
    backgroundColor: "#003C7D",
  },
  segmentClaimed: {
    backgroundColor: "#1E6B3A",
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  progressText: {
    fontFamily: "Onest_700Bold",
    fontSize: 13.5,
    color: "#17161A",
  },
  scanBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: "#EFECE6",
    paddingHorizontal: 14,
    height: 40,
    borderRadius: 13,
  },
  scanBtnText: {
    fontFamily: "Onest_700Bold",
    fontSize: 13.5,
    color: "#17161A",
  },
  navyBtn: {
    backgroundColor: "#003C7D",
    paddingHorizontal: 18,
    height: 40,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  navyBtnText: {
    fontFamily: "Onest_700Bold",
    fontSize: 13.5,
    color: "#FFFFFF",
  },
  claimBtn: {
    backgroundColor: "#8A1C33",
    paddingHorizontal: 16,
    height: 40,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  claimBtnText: {
    fontFamily: "Onest_700Bold",
    fontSize: 13.5,
    color: "#FFFFFF",
  },
  claimedPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#E8F5EC",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  claimedPillText: {
    fontFamily: "Onest_700Bold",
    fontSize: 12.5,
    color: "#1E6B3A",
  },

  /* Empty State */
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
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.975 }],
  },
});
