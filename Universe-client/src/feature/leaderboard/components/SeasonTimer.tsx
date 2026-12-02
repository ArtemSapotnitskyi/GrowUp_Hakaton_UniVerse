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
    <View style={styles.card}>
      <View style={styles.labelGroup}>
        <View style={styles.iconCircle}>
          <ClockIcon color="#003C7D" />
        </View>
        <Text style={styles.label}>Ends in</Text>
      </View>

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
  card: {
    marginHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#ECE8E1",
    borderRadius: 18,
    paddingVertical: 9,
    paddingLeft: 10,
    paddingRight: 11,
    shadowColor: "#17161A",
    shadowOpacity: 0.025,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  labelGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  iconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#EBF3FC",
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 13.5,
    color: "#17161A",
    letterSpacing: -0.1,
  },
  segments: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  chip: {
    backgroundColor: "#EBF3FC",
    paddingHorizontal: 8,
    paddingVertical: 4.5,
    borderRadius: 9,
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
