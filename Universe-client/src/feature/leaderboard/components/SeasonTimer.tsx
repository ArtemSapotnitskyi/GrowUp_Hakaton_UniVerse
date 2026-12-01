import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { ClockIcon } from "./LeaderboardShared";

interface SeasonTimerProps {
  endDate: string;
}

interface TimeParts {
  months: number;
  days: number;
  hours: number;
  minutes: number;
}

function getTimeRemaining(endDate: string): TimeParts {
  const diffMs = Math.max(0, new Date(endDate).getTime() - Date.now());
  const totalMinutes = Math.floor(diffMs / 60000);
  const totalHours = Math.floor(totalMinutes / 60);
  const totalDays = Math.floor(totalHours / 24);

  const months = Math.floor(totalDays / 30);
  const days = totalDays % 30;
  const hours = totalHours % 24;
  const minutes = totalMinutes % 60;

  return { months, days, hours, minutes };
}

export default function SeasonTimer({ endDate }: SeasonTimerProps) {
  const [time, setTime] = useState<TimeParts>(() => getTimeRemaining(endDate));

  useEffect(() => {
    setTime(getTimeRemaining(endDate));
    const interval = setInterval(() => {
      setTime(getTimeRemaining(endDate));
    }, 30_000);

    return () => clearInterval(interval);
  }, [endDate]);

  const segments = [
    { value: time.months, unit: "mo" },
    { value: time.days, unit: "d" },
    { value: String(time.hours).padStart(2, "0"), unit: "h" },
    { value: String(time.minutes).padStart(2, "0"), unit: "m" },
  ];

  return (
    <View style={styles.pill}>
      <View style={styles.labelGroup}>
        <ClockIcon color="#003C7D" />
        <Text style={styles.label}>Ends in</Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.segments}>
        {segments.map(({ value, unit }) => (
          <View key={unit} style={styles.chip}>
            <Text style={styles.value}>
              {value}
              <Text style={styles.unit}>{unit}</Text>
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    backgroundColor: "#EBF3FC",
    borderWidth: 1,
    borderColor: "#D0E5FB",
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 12,
    gap: 10,
  },
  labelGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  label: {
    fontFamily: "Onest_500Medium",
    fontSize: 13,
    color: "#003C7D",
  },
  divider: {
    width: 1,
    height: 14,
    backgroundColor: "#BFD9F7",
  },
  segments: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  chip: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
  },
  value: {
    fontFamily: "Onest_700Bold",
    fontSize: 13,
    color: "#003C7D",
    fontVariant: ["tabular-nums"],
  },
  unit: {
    fontFamily: "Onest_500Medium",
    fontSize: 11,
    color: "#4B6F99",
  },
});
