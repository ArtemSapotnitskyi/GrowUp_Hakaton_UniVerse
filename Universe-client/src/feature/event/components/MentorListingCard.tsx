import React, { memo } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  ArrowUpRight,
  Clock,
  Coins,
  MessageCircle,
  User,
  UserCheck,
} from "lucide-react-native";
import Svg, { Circle } from "react-native-svg";
import { MENTOR_REWARD_COINS, type MentorRequest } from "../types";

interface MentorListingCardProps {
  request: MentorRequest;
  isPending: boolean;
  onAccept: (id: string) => void;
  onOpenThread: (id: string) => void;
}

const CoinIcon = () => (
  <Svg width={22} height={22} viewBox="0 0 22 22" fill="none">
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

const STATUS_THEME = {
  open: {
    label: "Open",
    dot: "#0F5CC0",
    headerBg: "#F2F7FD",
    headerBorder: "#DFECFA",
    orbBg: "rgba(15, 92, 192, 0.08)",
    cardBorder: "#E5E8EE",
    pillBorder: "#D2E2F5",
    pillText: "#042B59",
  },
  assigned: {
    label: "Assigned",
    dot: "#D97706",
    headerBg: "#FDF6EA",
    headerBorder: "#F5E4C5",
    orbBg: "rgba(217, 119, 6, 0.09)",
    cardBorder: "#EFE2CC",
    pillBorder: "#F1D9AF",
    pillText: "#9A5700",
  },
  completed: {
    label: "Completed",
    dot: "#16A34A",
    headerBg: "#F0FAF4",
    headerBorder: "#D2EEDB",
    orbBg: "rgba(22, 163, 74, 0.09)",
    cardBorder: "#CBE6D4",
    pillBorder: "#BFE6CB",
    pillText: "#166534",
  },
} as const;

function getInitials(name?: string | null): string {
  const parts = name?.trim().split(/\s+/).filter(Boolean) ?? [];
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function MentorListingCard({
  request,
  isPending,
  onAccept,
  onOpenThread,
}: MentorListingCardProps) {
  const theme = STATUS_THEME[request.status] ?? STATUS_THEME.open;
  const canHelp = request.status === "open" && !request.isAuthor;
  const hasThread =
    request.status !== "open" && (request.isAuthor || request.isHelper);
  const isWaitingForMentor = request.status === "open" && request.isAuthor;
  const isCompleted = request.status === "completed";

  const description = request.description?.trim();
  const helperName = request.helperName?.trim();
  const authorInitials = getInitials(request.authorName);

  const eyebrowLabel = request.isAuthor
    ? "YOUR REQUEST"
    : request.isHelper
      ? "MENTORING"
      : "MENTOR REQUEST";

  return (
    <View style={[styles.card, { borderColor: theme.cardBorder }]}>
      {/* Tinted Status Header */}
      <View
        style={[
          styles.headerPanel,
          {
            backgroundColor: theme.headerBg,
            borderColor: theme.headerBorder,
          },
        ]}
      >
        <View
          pointerEvents="none"
          style={[styles.headerOrb, { backgroundColor: theme.orbBg }]}
        />

        <View style={styles.headerTopRow}>
          <Text style={[styles.eyebrowText, { color: theme.pillText }]}>
            {eyebrowLabel}
          </Text>

          <View style={[styles.statusPill, { borderColor: theme.pillBorder }]}>
            <View style={[styles.statusDot, { backgroundColor: theme.dot }]} />
            <Text style={[styles.statusText, { color: theme.pillText }]}>
              {theme.label}
            </Text>
          </View>
        </View>

        <Text style={styles.title}>{request.title}</Text>
      </View>

      {/* Card Body */}
      <View style={styles.body}>
        {/* People Pairing Card */}
        <View style={styles.peopleSheet}>
          <View style={styles.personRow}>
            <View style={styles.avatarColumn}>
              <View style={styles.authorAvatar}>
                {authorInitials ? (
                  <Text style={styles.authorInitials}>{authorInitials}</Text>
                ) : (
                  <User size={15} color="#042B59" strokeWidth={2.2} />
                )}
              </View>
              {Boolean(helperName) && <View style={styles.avatarConnector} />}
            </View>

            <View
              style={[
                styles.personCopy,
                Boolean(helperName) && styles.personCopySpaced,
              ]}
            >
              <View style={styles.captionRow}>
                <Text style={styles.personCaption}>REQUESTED BY</Text>
                {request.isAuthor && (
                  <View style={styles.youTag}>
                    <Text style={styles.youTagText}>You</Text>
                  </View>
                )}
              </View>
              <Text style={styles.personName} numberOfLines={1}>
                {request.authorName}
              </Text>
            </View>
          </View>

          {Boolean(helperName) && (
            <View style={styles.personRow}>
              <View style={styles.avatarColumn}>
                <View
                  style={[
                    styles.helperAvatar,
                    isCompleted && styles.helperAvatarCompleted,
                  ]}
                >
                  <UserCheck size={15} color="#FFFFFF" strokeWidth={2.2} />
                </View>
              </View>

              <View style={styles.personCopy}>
                <View style={styles.captionRow}>
                  <Text style={styles.personCaption}>MENTOR</Text>
                  {request.isHelper && (
                    <View style={styles.youTag}>
                      <Text style={styles.youTagText}>You</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.personName} numberOfLines={1}>
                  {helperName}
                </Text>
              </View>
            </View>
          )}
        </View>

        {Boolean(description) && (
          <Text style={styles.description}>{description}</Text>
        )}

        {/* Bottom Action Dock */}
        <View style={styles.actionDock}>
          <View
            style={styles.rewardPill}
            accessibilityLabel={`Reward ${MENTOR_REWARD_COINS} coins`}
          >
            <CoinIcon />
            <View style={styles.rewardCopy}>
              <Text style={styles.rewardAmount}>+{MENTOR_REWARD_COINS}</Text>
              <Text style={styles.rewardCaption}>reward</Text>
            </View>
          </View>

          {canHelp && (
            <Pressable
              onPress={() => onAccept(request.id)}
              disabled={isPending}
              accessibilityRole="button"
              accessibilityLabel="Offer help"
              accessibilityState={{ disabled: isPending, busy: isPending }}
              style={({ pressed }) => [
                styles.actionButton,
                !isPending && styles.primaryButtonShadow,
                isPending && styles.actionButtonDisabled,
                pressed && !isPending && styles.pressed,
              ]}
            >
              {isPending ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Text style={styles.actionButtonText}>Help</Text>
                  <ArrowUpRight size={16} color="#FFFFFF" strokeWidth={2.4} />
                </>
              )}
            </Pressable>
          )}

          {hasThread && (
            <Pressable
              onPress={() => onOpenThread(request.id)}
              disabled={isPending}
              accessibilityRole="button"
              accessibilityLabel="Open messages"
              accessibilityState={{ disabled: isPending, busy: isPending }}
              style={({ pressed }) => [
                styles.actionButton,
                isCompleted
                  ? styles.secondaryActionButton
                  : !isPending && styles.primaryButtonShadow,
                isPending && styles.actionButtonDisabled,
                pressed && !isPending && styles.pressed,
              ]}
            >
              {isPending ? (
                <ActivityIndicator
                  size="small"
                  color={isCompleted ? "#1B1A1E" : "#FFFFFF"}
                />
              ) : (
                <>
                  <MessageCircle
                    size={15}
                    color={isCompleted ? "#1B1A1E" : "#FFFFFF"}
                    strokeWidth={2.3}
                  />
                  <Text
                    style={[
                      styles.actionButtonText,
                      isCompleted && styles.secondaryActionButtonText,
                    ]}
                  >
                    Messages
                  </Text>
                </>
              )}
            </Pressable>
          )}

          {isWaitingForMentor && (
            <View style={styles.waitingBadge}>
              <Clock size={14} color="#787269" strokeWidth={2.1} />
              <Text style={styles.waitingBadgeText} numberOfLines={1}>
                Waiting for mentor
              </Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

export default memo(MentorListingCard);

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 26,
    borderWidth: 1,
    padding: 6,
    shadowColor: "#0C1829",
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  headerPanel: {
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 15,
    paddingVertical: 14,
    overflow: "hidden",
    position: "relative",
    gap: 10,
  },
  headerOrb: {
    position: "absolute",
    width: 136,
    height: 136,
    borderRadius: 68,
    top: -64,
    right: -34,
  },
  headerTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  eyebrowText: {
    fontFamily: "Onest_700Bold",
    fontSize: 10,
    lineHeight: 13,
    letterSpacing: 1.05,
    opacity: 0.78,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
  },
  statusText: {
    fontFamily: "Onest_700Bold",
    fontSize: 11.5,
    lineHeight: 14,
  },
  title: {
    fontFamily: "Onest_700Bold",
    fontSize: 19,
    lineHeight: 24,
    letterSpacing: -0.35,
    color: "#111827",
  },
  body: {
    paddingHorizontal: 10,
    paddingTop: 11,
    paddingBottom: 8,
    gap: 12,
  },
  peopleSheet: {
    backgroundColor: "#F7F5F0",
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#EFECE3",
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  personRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 11,
  },
  avatarColumn: {
    width: 34,
    alignItems: "center",
  },
  avatarConnector: {
    width: 1.5,
    height: 14,
    borderRadius: 1,
    backgroundColor: "#DDD7CA",
    marginVertical: 3,
  },
  authorAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5DFD3",
    alignItems: "center",
    justifyContent: "center",
  },
  authorInitials: {
    fontFamily: "Onest_700Bold",
    fontSize: 12,
    color: "#042B59",
    letterSpacing: 0.3,
  },
  helperAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#042B59",
    alignItems: "center",
    justifyContent: "center",
  },
  helperAvatarCompleted: {
    backgroundColor: "#1E8E4E",
  },
  personCopy: {
    flex: 1,
    minHeight: 34,
    justifyContent: "center",
    gap: 1,
  },
  personCopySpaced: {
    paddingBottom: 10,
  },
  captionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  personCaption: {
    fontFamily: "Onest_700Bold",
    fontSize: 9.5,
    lineHeight: 12,
    letterSpacing: 0.85,
    color: "#8D877D",
  },
  youTag: {
    backgroundColor: "#EAE6DC",
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 999,
  },
  youTagText: {
    fontFamily: "Onest_700Bold",
    fontSize: 9.5,
    lineHeight: 12,
    color: "#4F4A42",
  },
  personName: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 13.5,
    lineHeight: 18,
    color: "#1B1A1E",
  },
  description: {
    paddingHorizontal: 2,
    fontFamily: "Onest_400Regular",
    fontSize: 14,
    lineHeight: 20,
    color: "#524E48",
  },
  actionDock: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: 10,
  },
  rewardPill: {
    flexShrink: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 46,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 15,
    backgroundColor: "#FFF6DF",
    borderWidth: 1,
    borderColor: "#F2D996",
  },
  rewardCopy: {
    justifyContent: "center",
  },
  rewardAmount: {
    fontFamily: "Onest_700Bold",
    fontSize: 14,
    lineHeight: 16,
    color: "#694500",
  },
  rewardCaption: {
    fontFamily: "Onest_400Regular",
    fontSize: 10.5,
    lineHeight: 13,
    color: "#946E1B",
  },
  actionButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 15,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "#042B59",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  secondaryActionButton: {
    backgroundColor: "#F4F2EC",
    borderWidth: 1,
    borderColor: "#E1DCD0",
  },
  primaryButtonShadow: {
    shadowColor: "#042B59",
    shadowOpacity: 0.22,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  actionButtonDisabled: {
    opacity: 0.5,
  },
  actionButtonText: {
    fontFamily: "Onest_700Bold",
    fontSize: 14,
    color: "#FFFFFF",
    textAlign: "center",
  },
  secondaryActionButtonText: {
    color: "#1B1A1E",
  },
  waitingBadge: {
    flex: 1,
    minHeight: 46,
    borderRadius: 15,
    paddingHorizontal: 12,
    backgroundColor: "#F7F5F0",
    borderWidth: 1,
    borderColor: "#E8E4DA",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  waitingBadgeText: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 12.5,
    color: "#787269",
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
});
