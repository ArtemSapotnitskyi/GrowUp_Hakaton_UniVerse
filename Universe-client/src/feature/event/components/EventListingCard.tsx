import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Clock, MapPin } from "lucide-react-native";
import type { EventCard } from "../types";
import {
  formatDotDate,
  formatEventTimeRange,
  getEventActionState,
} from "../utils/eventHelpers";
import { AttendeePreview, RewardPill } from "./EventShared";

interface EventListingCardProps {
  event: EventCard;
  serverNow: number;
  isPending: boolean;
  onToggleParticipation: (event: EventCard) => void;
}

export default function EventListingCard({
  event,
  serverNow,
  isPending,
  onToggleParticipation,
}: EventListingCardProps) {
  const action = getEventActionState(event, serverNow);
  const isButtonDisabled = isPending || action.disabled;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>{event.title}</Text>
        <View style={styles.datePill}>
          <Text style={styles.dateText}>{formatDotDate(event.startsAt)}</Text>
        </View>
      </View>

      <View style={styles.infoGrid}>
        <View style={styles.scheduleTile}>
          <View style={styles.detailRow}>
            <Clock size={18} color="#262529" strokeWidth={1.9} />
            <Text style={styles.detailText} numberOfLines={2}>
              {formatEventTimeRange(event.startsAt, event.endsAt)}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <MapPin size={18} color="#262529" strokeWidth={1.9} />
            <Text style={styles.detailText} numberOfLines={3}>
              {event.location}
            </Text>
          </View>
        </View>

        <View style={styles.attendeesTile}>
          <Text style={styles.attendeesLabel}>Attendees</Text>
          <AttendeePreview count={event.attendeeCount} />
        </View>
      </View>

      <Text style={styles.description}>{event.description}</Text>

      <View style={styles.footer}>
        <View style={styles.footerLeft}>
          {event.rewardCoins > 0 && <RewardPill coins={event.rewardCoins} />}
          {event.isJoined && (
            <View style={styles.joinedBadge}>
              <Text style={styles.joinedBadgeText}>Joined</Text>
            </View>
          )}
        </View>

        <Pressable
          onPress={() => onToggleParticipation(event)}
          disabled={isButtonDisabled}
          accessibilityRole="button"
          accessibilityLabel={action.label}
          accessibilityState={{ disabled: isButtonDisabled, busy: isPending }}
          style={({ pressed }) => [
            styles.actionBtn,
            action.isCancel && styles.cancelBtn,
            isButtonDisabled && styles.actionBtnDisabled,
            pressed && !isButtonDisabled && styles.pressed,
          ]}
        >
          {isPending ? (
            <ActivityIndicator
              size="small"
              color={action.isCancel ? "#B91C1C" : "#FFFFFF"}
            />
          ) : (
            <Text
              style={[
                styles.actionBtnText,
                action.isCancel && styles.cancelBtnText,
              ]}
            >
              {action.label}
            </Text>
          )}
        </Pressable>
      </View>

      {action.cancelDeadlineText && (
        <Text style={styles.helperCaption}>{action.cancelDeadlineText}</Text>
      )}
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
    fontSize: 22,
    lineHeight: 27,
    letterSpacing: -0.4,
    color: "#17161A",
  },
  datePill: {
    backgroundColor: "#F4F4F5",
    borderWidth: 1,
    borderColor: "#E8E8EC",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  dateText: {
    fontFamily: "Onest_700Bold",
    fontSize: 13,
    color: "#17161A",
    fontVariant: ["tabular-nums"],
  },
  infoGrid: {
    flexDirection: "row",
    gap: 8,
  },
  scheduleTile: {
    flex: 1.45,
    backgroundColor: "#F4F4F5",
    borderRadius: 12,
    padding: 12,
    gap: 10,
    justifyContent: "center",
  },
  attendeesTile: {
    flex: 1,
    backgroundColor: "#F4F4F5",
    borderRadius: 12,
    padding: 12,
    gap: 10,
    justifyContent: "space-between",
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  detailText: {
    flex: 1,
    fontFamily: "Onest_600SemiBold",
    fontSize: 13.5,
    lineHeight: 18.5,
    color: "#17161A",
  },
  attendeesLabel: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 13,
    color: "#646973",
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
    flexWrap: "wrap",
    gap: 8,
    paddingTop: 2,
  },
  footerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  joinedBadge: {
    backgroundColor: "#EAF7EE",
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  joinedBadgeText: {
    fontFamily: "Onest_700Bold",
    fontSize: 12.5,
    color: "#15803D",
  },
  actionBtn: {
    minWidth: 96,
    height: 38,
    paddingHorizontal: 20,
    borderRadius: 19,
    backgroundColor: "#003C7D",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: "auto",
  },
  cancelBtn: {
    backgroundColor: "#FDECEC",
    borderWidth: 1,
    borderColor: "#F5D0D0",
  },
  actionBtnDisabled: {
    opacity: 0.45,
  },
  actionBtnText: {
    fontFamily: "Onest_700Bold",
    fontSize: 14.5,
    color: "#FFFFFF",
    fontVariant: ["tabular-nums"],
  },
  cancelBtnText: {
    color: "#B91C1C",
  },
  helperCaption: {
    fontFamily: "Onest_400Regular",
    fontSize: 12.5,
    color: "#8B857D",
    marginTop: -4,
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.97 }],
  },
});
