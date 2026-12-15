import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { MessageCircle, User, UserCheck } from "lucide-react-native";
import { MENTOR_REWARD_COINS, type MentorRequest } from "../types";
import { RewardPill } from "./EventShared";

interface MentorListingCardProps {
  request: MentorRequest;
  isPending: boolean;
  onAccept: (id: string) => void;
  onOpenThread: (id: string) => void;
}

const STATUS_STYLE = {
  open: {
    label: "Open",
    bg: "#EAF1FA",
    text: "#003C7D",
  },
  assigned: {
    label: "Assigned",
    bg: "#FCEFD9",
    text: "#A15C00",
  },
  completed: {
    label: "Completed",
    bg: "#EAF7EE",
    text: "#15803D",
  },
} as const;

export default function MentorListingCard({
  request,
  isPending,
  onAccept,
  onOpenThread,
}: MentorListingCardProps) {
  const statusBadge = STATUS_STYLE[request.status] ?? STATUS_STYLE.open;
  const canHelp = request.status === "open" && !request.isAuthor;
  const hasThread =
    request.status !== "open" && (request.isAuthor || request.isHelper);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>{request.title}</Text>
        <View style={[styles.statusPill, { backgroundColor: statusBadge.bg }]}>
          <Text style={[styles.statusText, { color: statusBadge.text }]}>
            {statusBadge.label}
          </Text>
        </View>
      </View>

      <View style={styles.metaTile}>
        <View style={styles.metaRow}>
          <User size={16} color="#5F5A55" strokeWidth={2} />
          <Text style={styles.metaText} numberOfLines={1}>
            Requested by{" "}
            <Text style={styles.metaHighlight}>{request.authorName}</Text>
          </Text>
        </View>

        {Boolean(request.helperName) && (
          <View style={styles.metaRow}>
            <UserCheck size={16} color="#003C7D" strokeWidth={2} />
            <Text style={styles.metaText} numberOfLines={1}>
              Helper:{" "}
              <Text style={styles.metaHighlight}>{request.helperName}</Text>
            </Text>
          </View>
        )}
      </View>

      <Text style={styles.description}>{request.description}</Text>

      <View style={styles.footer}>
        <RewardPill coins={MENTOR_REWARD_COINS} />

        {canHelp && (
          <Pressable
            onPress={() => onAccept(request.id)}
            disabled={isPending}
            accessibilityRole="button"
            accessibilityLabel="Offer help"
            style={({ pressed }) => [
              styles.actionBtn,
              isPending && styles.actionBtnDisabled,
              pressed && !isPending && styles.pressed,
            ]}
          >
            {isPending ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.actionBtnText}>Help</Text>
            )}
          </Pressable>
        )}

        {hasThread && (
          <Pressable
            onPress={() => onOpenThread(request.id)}
            disabled={isPending}
            accessibilityRole="button"
            accessibilityLabel="Open messages"
            style={({ pressed }) => [
              styles.actionBtn,
              isPending && styles.actionBtnDisabled,
              pressed && !isPending && styles.pressed,
            ]}
          >
            <MessageCircle size={15} color="#FFFFFF" strokeWidth={2.2} />
            <Text style={styles.actionBtnText}>Messages</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#EAE7E0",
    padding: 16,
    gap: 12,
    shadowColor: "#17161A",
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
  },
  title: {
    flex: 1,
    fontFamily: "Onest_700Bold",
    fontSize: 21,
    lineHeight: 26,
    letterSpacing: -0.4,
    color: "#17161A",
  },
  statusPill: {
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  statusText: {
    fontFamily: "Onest_700Bold",
    fontSize: 12.5,
  },
  metaTile: {
    backgroundColor: "#F4F4F5",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 6,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  metaText: {
    flex: 1,
    fontFamily: "Onest_400Regular",
    fontSize: 13.5,
    color: "#5F5A55",
  },
  metaHighlight: {
    fontFamily: "Onest_600SemiBold",
    color: "#17161A",
  },
  description: {
    fontFamily: "Onest_400Regular",
    fontSize: 14.5,
    lineHeight: 20.5,
    color: "#646973",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingTop: 2,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minWidth: 96,
    height: 38,
    paddingHorizontal: 18,
    borderRadius: 19,
    backgroundColor: "#003C7D",
    marginLeft: "auto",
  },
  actionBtnDisabled: {
    opacity: 0.45,
  },
  actionBtnText: {
    fontFamily: "Onest_700Bold",
    fontSize: 14.5,
    color: "#FFFFFF",
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.97 }],
  },
});
