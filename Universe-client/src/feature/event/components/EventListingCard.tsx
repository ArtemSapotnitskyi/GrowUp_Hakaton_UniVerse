import React, { memo } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Svg, { Circle } from "react-native-svg";
import { Feather } from "@expo/vector-icons";
import type { EventCard } from "../types";
import {
  formatEventTimeRange,
  getEventActionState,
} from "../utils/eventHelpers";

interface EventListingCardProps {
  event: EventCard;
  serverNow: number;
  isPending: boolean;
  onToggleParticipation: (event: EventCard) => void;
}

const dayFormatter = new Intl.DateTimeFormat("en-GB", { day: "2-digit" });
const monthFormatter = new Intl.DateTimeFormat("en-GB", { month: "short" });
const weekdayFormatter = new Intl.DateTimeFormat("en-GB", { weekday: "long" });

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

function getDateParts(iso: string): {
  day: string;
  month: string;
  weekday: string;
} {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return { day: "—", month: "", weekday: "" };
  }
  return {
    day: dayFormatter.format(parsed),
    month: monthFormatter.format(parsed).toUpperCase(),
    weekday: weekdayFormatter.format(parsed).toUpperCase(),
  };
}

function EventListingCard({
  event,
  serverNow,
  isPending,
  onToggleParticipation,
}: EventListingCardProps) {
  const action = getEventActionState(event, serverNow);
  const { day, month, weekday } = getDateParts(event.startsAt);
  const timeRange = formatEventTimeRange(event.startsAt, event.endsAt);
  const location = event.location?.trim();
  const description = event.description?.trim();
  const isButtonDisabled = isPending || action.disabled;

  return (
    <View style={[styles.card, event.isJoined && styles.cardJoined]}>
      {/* Framed Hero Pass Header */}
      <View style={[styles.hero, event.isJoined && styles.heroJoined]}>
        <View
          pointerEvents="none"
          style={[styles.heroOrb, event.isJoined && styles.heroOrbJoined]}
        />
        <View pointerEvents="none" style={styles.heroRing} />

        <View style={styles.heroTopRow}>
          <View style={styles.heroPills}>
            {event.isJoined && (
              <View style={styles.joinedChip}>
                <View style={styles.joinedDot} />
                <Text style={styles.joinedChipText}>Joined</Text>
              </View>
            )}

            <View
              style={styles.attendeesChip}
              accessibilityLabel={`${event.attendeeCount} attendees`}
            >
              <Feather name="users" size={12} color="#D8E7FA" />
              <Text style={styles.attendeesChipText}>
                {event.attendeeCount} going
              </Text>
            </View>
          </View>

          <View style={styles.dateStamp}>
            <Text style={styles.dateDay}>{day}</Text>
            {Boolean(month) && <Text style={styles.dateMonth}>{month}</Text>}
          </View>
        </View>

        <View style={styles.heroTitleBlock}>
          {Boolean(weekday) && (
            <Text style={styles.weekdayLabel}>{weekday}</Text>
          )}
          <Text style={styles.title}>{event.title}</Text>
        </View>
      </View>

      {/* Tactile Card Body */}
      <View style={styles.body}>
        <View style={styles.bentoSheet}>
          <View style={styles.bentoRow}>
            <View style={styles.bentoIconTile}>
              <Feather name="clock" size={14} color="#042B59" />
            </View>
            <View style={styles.bentoCopy}>
              <Text style={styles.bentoCaption}>TIME</Text>
              <Text style={styles.bentoValue}>{timeRange}</Text>
            </View>
          </View>

          {Boolean(location) && (
            <>
              <View style={styles.bentoDivider} />
              <View style={styles.bentoRow}>
                <View style={styles.bentoIconTile}>
                  <Feather name="map-pin" size={14} color="#042B59" />
                </View>
                <View style={styles.bentoCopy}>
                  <Text style={styles.bentoCaption}>LOCATION</Text>
                  <Text style={styles.bentoValue}>{location}</Text>
                </View>
              </View>
            </>
          )}
        </View>

        {Boolean(description) && (
          <Text style={styles.description}>{description}</Text>
        )}

        {/* Bottom Action Dock */}
        <View style={styles.actionDock}>
          {event.rewardCoins > 0 && (
            <View
              style={styles.rewardPill}
              accessibilityLabel={`Reward ${event.rewardCoins} coins after event`}
            >
              <CoinIcon />
              <View style={styles.rewardCopy}>
                <Text style={styles.rewardAmount}>+{event.rewardCoins}</Text>
                <Text style={styles.rewardCaption}>after event</Text>
              </View>
            </View>
          )}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={action.label}
            accessibilityState={{ disabled: isButtonDisabled, busy: isPending }}
            disabled={isButtonDisabled}
            onPress={() => onToggleParticipation(event)}
            style={({ pressed }) => [
              styles.actionButton,
              !action.isCancel &&
                !isButtonDisabled &&
                styles.primaryButtonShadow,
              action.isCancel && styles.cancelButton,
              isButtonDisabled && styles.disabledButton,
              pressed && !isButtonDisabled && styles.pressed,
            ]}
          >
            {isPending ? (
              <ActivityIndicator
                size="small"
                color={action.isCancel ? "#3B3835" : "#FFFFFF"}
              />
            ) : (
              <>
                <Text
                  style={[
                    styles.buttonLabel,
                    action.isCancel && styles.cancelLabel,
                    isButtonDisabled && styles.disabledLabel,
                  ]}
                >
                  {action.label}
                </Text>
                {!isButtonDisabled && (
                  <Feather
                    name={action.isCancel ? "x" : "arrow-up-right"}
                    size={15}
                    color={action.isCancel ? "#5C5751" : "#FFFFFF"}
                  />
                )}
              </>
            )}
          </Pressable>
        </View>

        {Boolean(action.cancelDeadlineText) && (
          <View style={styles.deadlineRow}>
            <Feather name="info" size={12} color="#8D867C" />
            <Text style={styles.deadlineNote}>{action.cancelDeadlineText}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

export default memo(EventListingCard);

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "#E8E4DB",
    padding: 7,
    shadowColor: "#0C1829",
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  cardJoined: {
    borderColor: "#B7DFC5",
  },
  hero: {
    backgroundColor: "#042B59",
    borderRadius: 21,
    padding: 16,
    overflow: "hidden",
    position: "relative",
    gap: 18,
  },
  heroJoined: {
    backgroundColor: "#063354",
  },
  heroOrb: {
    position: "absolute",
    width: 176,
    height: 176,
    borderRadius: 88,
    backgroundColor: "rgba(74, 152, 255, 0.18)",
    top: -76,
    right: -46,
  },
  heroOrbJoined: {
    backgroundColor: "rgba(52, 211, 153, 0.22)",
  },
  heroRing: {
    position: "absolute",
    width: 128,
    height: 128,
    borderRadius: 64,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    bottom: -62,
    left: -34,
  },
  heroTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  heroPills: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 7,
  },
  joinedChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(34, 197, 94, 0.2)",
    borderWidth: 1,
    borderColor: "rgba(134, 239, 172, 0.42)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  joinedDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: "#6EE7B7",
  },
  joinedChipText: {
    fontFamily: "Onest_700Bold",
    fontSize: 11.5,
    color: "#ECFDF5",
  },
  attendeesChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255, 255, 255, 0.11)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  attendeesChipText: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 11.5,
    color: "#E7F1FC",
  },
  dateStamp: {
    minWidth: 54,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 10,
    paddingVertical: 7,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#00142E",
    shadowOpacity: 0.22,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  dateDay: {
    fontFamily: "Onest_700Bold",
    fontSize: 20,
    lineHeight: 22,
    color: "#042B59",
  },
  dateMonth: {
    fontFamily: "Onest_700Bold",
    fontSize: 10,
    lineHeight: 12,
    letterSpacing: 0.9,
    color: "#3F6996",
    marginTop: 1,
  },
  heroTitleBlock: {
    gap: 4,
  },
  weekdayLabel: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 10.5,
    lineHeight: 13,
    letterSpacing: 1.1,
    color: "#9CC2EC",
  },
  title: {
    fontFamily: "Onest_700Bold",
    fontSize: 20,
    lineHeight: 25,
    letterSpacing: -0.35,
    color: "#FFFFFF",
  },
  body: {
    paddingHorizontal: 11,
    paddingTop: 14,
    paddingBottom: 10,
    gap: 13,
  },
  description: {
    fontFamily: "Onest_400Regular",
    fontSize: 14,
    lineHeight: 20,
    color: "#58544E",
  },
  bentoSheet: {
    backgroundColor: "#F7F5F0",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#EFECE3",
    padding: 11,
    gap: 10,
  },
  bentoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  bentoIconTile: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EAE5DA",
    alignItems: "center",
    justifyContent: "center",
  },
  bentoCopy: {
    flex: 1,
    gap: 1,
  },
  bentoCaption: {
    fontFamily: "Onest_700Bold",
    fontSize: 9.5,
    lineHeight: 12,
    letterSpacing: 0.85,
    color: "#8D877D",
  },
  bentoValue: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 13.5,
    lineHeight: 18,
    color: "#1B1A1E",
  },
  bentoDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: "#E4DFD3",
  },
  actionDock: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: 10,
  },
  rewardPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 48,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: "#FFF6DF",
    borderWidth: 1,
    borderColor: "#F2D996",
  },

  rewardCopy: {
    justifyContent: "center",
  },
  rewardAmount: {
    fontFamily: "Onest_700Bold",
    fontSize: 14.5,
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
    minHeight: 48,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#042B59",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  primaryButtonShadow: {
    shadowColor: "#042B59",
    shadowOpacity: 0.24,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  cancelButton: {
    backgroundColor: "#F7F5F0",
    borderWidth: 1,
    borderColor: "#DAD5C9",
  },
  disabledButton: {
    backgroundColor: "#EFECE6",
    borderWidth: 0,
  },
  buttonLabel: {
    fontFamily: "Onest_700Bold",
    fontSize: 14,
    color: "#FFFFFF",
    textAlign: "center",
  },
  cancelLabel: {
    color: "#3B3835",
  },
  disabledLabel: {
    color: "#969087",
  },
  deadlineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 2,
  },
  deadlineNote: {
    flex: 1,
    fontFamily: "Onest_400Regular",
    fontSize: 12,
    lineHeight: 16,
    color: "#807A71",
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
});
