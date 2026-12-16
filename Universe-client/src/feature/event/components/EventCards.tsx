import { Feather } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import Button from "../../../components/ui/Button/Button";
import type {
  EventCard,
  MentorRequest,
} from "../../../services/events.service";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});
const timeFormat = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
});

export function EventListingCard({
  event,
  serverNow,
  disabled,
  onParticipation,
}: {
  event: EventCard;
  serverNow: number;
  disabled: boolean;
  onParticipation: () => void;
}) {
  const startsAt = new Date(event.startsAt);
  const endsAt = new Date(event.endsAt);
  const cancelClosesAt = startsAt.getTime() - 30 * 60 * 1000;
  const actionClosed = event.isJoined
    ? serverNow >= cancelClosesAt
    : serverNow >= startsAt.getTime();
  const date = dateFormat.format(startsAt).replace(/\//g, ".");
  const endDate = dateFormat.format(endsAt).replace(/\//g, ".");
  const timeRange = `${timeFormat.format(startsAt)}–${timeFormat.format(endsAt)}`;
  const remaining = event.canJoinAt
    ? Math.max(0, Math.ceil((Date.parse(event.canJoinAt) - serverNow) / 1000))
    : 0;
  const cooldown = remaining > 0;
  const clock = `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`;
  let actionLabel = event.isJoined
    ? "Cancel"
    : cooldown
      ? `Join ${clock}`
      : "Join";
  if (actionClosed) {
    actionLabel = event.isJoined ? "Cancel closed" : "Join closed";
    if (serverNow >= endsAt.getTime()) actionLabel = "Ended";
  }

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.title}>{event.title}</Text>
        <Text style={styles.date}>{date}</Text>
      </View>
      <View style={styles.cardDetails}>
        <View style={styles.schedule}>
          <View style={styles.detailRow}>
            <Feather name="clock" size={19} color="#414142" />
            <Text style={styles.detailText}>
              {timeRange}
              {endDate !== date ? ` (${endDate})` : ""}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Feather name="map-pin" size={19} color="#414142" />
            <Text style={styles.detailText}>{event.location}</Text>
          </View>
        </View>
        <View style={styles.attendees}>
          <Text style={styles.muted}>Attendees</Text>
          <View style={styles.detailRow}>
            <View style={styles.peopleIcon}>
              <Feather name="users" size={17} color="#003C7D" />
            </View>
            <Text style={styles.count}>{event.attendeeCount}</Text>
          </View>
        </View>
      </View>
      <Text style={styles.description}>{event.description}</Text>
      <View style={styles.cardFooter}>
        {event.rewardCoins > 0 && (
          <View style={styles.reward}>
            <Feather name="disc" size={16} color="#D09312" />
            <Text style={styles.rewardText}>
              + {event.rewardCoins} after event
            </Text>
          </View>
        )}
        {event.isJoined && <Text style={styles.joined}>Joined</Text>}
        <Button
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          accessibilityState={{
            disabled: disabled || cooldown || actionClosed,
          }}
          disabled={disabled || cooldown || actionClosed}
          style={[
            styles.compactButton,
            event.isJoined && !disabled && !actionClosed && styles.cancelButton,
          ]}
          onPress={onParticipation}
        >
          <Text style={styles.buttonLabel}>{actionLabel}</Text>
        </Button>
      </View>
      {event.isJoined && !actionClosed && (
        <Text style={styles.muted}>
          Cancel before {timeFormat.format(cancelClosesAt)} on{" "}
          {dateFormat.format(cancelClosesAt)}
        </Text>
      )}
    </View>
  );
}

export function MentorListingCard({
  request,
  disabled,
  onHelp,
  onThread,
}: {
  request: MentorRequest;
  disabled: boolean;
  onHelp: () => void;
  onThread: () => void;
}) {
  const status =
    request.status === "open"
      ? "Open"
      : request.status === "assigned"
        ? "Assigned"
        : "Completed";
  const hasThread =
    request.status !== "open" && (request.isAuthor || request.isHelper);

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.title}>{request.title}</Text>
        <Text style={styles.date}>{status}</Text>
      </View>
      <Text style={styles.muted}>Requested by {request.authorName}</Text>
      {request.helperName && (
        <Text style={styles.muted}>Helper: {request.helperName}</Text>
      )}
      <Text style={styles.description}>{request.description}</Text>
      <View style={styles.cardFooter}>
        <View style={styles.reward}>
          <Feather name="disc" size={16} color="#D09312" />
          <Text style={styles.rewardText}>+ 30</Text>
        </View>
        {request.status === "open" && !request.isAuthor && (
          <Button
            accessibilityRole="button"
            disabled={disabled}
            onPress={onHelp}
            style={styles.compactButton}
          >
            <Text style={styles.buttonLabel}>Help</Text>
          </Button>
        )}
        {hasThread && (
          <Button
            accessibilityRole="button"
            disabled={disabled}
            onPress={onThread}
            style={styles.compactButton}
          >
            <Text style={styles.buttonLabel}>Messages</Text>
          </Button>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E8E8EC",
    borderRadius: 16,
    padding: 12,
    gap: 12,
  },
  cardHeader: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  title: {
    flex: 1,
    fontFamily: "Onest_700Bold",
    fontSize: 24,
    lineHeight: 27,
    color: "#17161A",
  },
  date: {
    overflow: "hidden",
    backgroundColor: "#F4F4F5",
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 8,
    fontFamily: "Onest_600SemiBold",
    color: "#17161A",
  },
  cardDetails: { flexDirection: "row", gap: 4 },
  schedule: {
    flex: 3,
    borderRadius: 9,
    backgroundColor: "#F4F4F5",
    padding: 12,
    gap: 12,
  },
  attendees: {
    flex: 2,
    borderRadius: 9,
    backgroundColor: "#F4F4F5",
    padding: 12,
    gap: 8,
  },
  detailRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  detailText: { flex: 1, color: "#17161A", fontFamily: "Onest_600SemiBold" },
  muted: { color: "#535C6D", fontFamily: "Onest_400Regular", fontSize: 13 },
  peopleIcon: { padding: 7, borderRadius: 7, backgroundColor: "#D2E5FA" },
  count: { color: "#003C7D", fontFamily: "Onest_700Bold", fontSize: 16 },
  description: {
    color: "#535C6D",
    fontFamily: "Onest_400Regular",
    fontSize: 15,
    lineHeight: 21,
  },
  cardFooter: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
  },
  joined: {
    maxWidth: "100%",
    fontFamily: "Onest_600SemiBold",
    fontSize: 13,
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 10,
    color: "#245738",
    backgroundColor: "#E1F2E6",
    overflow: "hidden",
  },
  reward: {
    maxWidth: "100%",
    backgroundColor: "#FBF0D4",
    borderRadius: 22,
    paddingHorizontal: 8,
    paddingVertical: 5,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  rewardText: {
    flexShrink: 1,
    color: "#6D4900",
    fontFamily: "Onest_700Bold",
    fontSize: 13,
  },
  compactButton: {
    maxWidth: "100%",
    height: "auto",
    minHeight: 40,
    borderRadius: 22,
    marginLeft: "auto",
    marginBottom: 0,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  buttonLabel: { fontSize: 14, textAlign: "center" },
  cancelButton: { backgroundColor: "#526173" },
});
