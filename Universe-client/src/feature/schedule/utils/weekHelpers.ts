import { WeekDayItem } from "../types";

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export function normalizeDate(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function getStartOfWeek(date: Date): Date {
  const normalized = normalizeDate(date);
  const day = normalized.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  return new Date(
    normalized.getFullYear(),
    normalized.getMonth(),
    normalized.getDate() + diffToMonday,
  );
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function getWeekDays(referenceDate: Date): WeekDayItem[] {
  const monday = getStartOfWeek(referenceDate);

  return DAY_LABELS.map((label, index) => {
    const date = addDays(monday, index);
    return {
      key: `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`,
      label,
      date,
    };
  });
}

export function getWeekdayIndex(date: Date): number {
  return (date.getDay() + 6) % 7;
}

export function getWeekPrefix(referenceDate: Date): string {
  const currentMonday = getStartOfWeek(new Date());
  const targetMonday = getStartOfWeek(referenceDate);

  const msPerWeek = 7 * 24 * 60 * 60 * 1000;
  const diffWeeks = Math.round(
    (targetMonday.getTime() - currentMonday.getTime()) / msPerWeek,
  );

  if (diffWeeks === 0) return "Current Week:";
  if (diffWeeks === 1) return "Next Week:";
  if (diffWeeks === -1) return "Last Week:";
  return "Week:";
}

export function formatWeekRange(referenceDate: Date): string {
  const start = getStartOfWeek(referenceDate);
  const end = addDays(start, 6);

  if (start.getMonth() === end.getMonth()) {
    const month = start.toLocaleDateString("en-US", { month: "long" });
    return `${month} ${start.getDate()}-${end.getDate()}`;
  }

  const startMonth = start.toLocaleDateString("en-US", { month: "short" });
  const endMonth = end.toLocaleDateString("en-US", { month: "short" });
  return `${startMonth} ${start.getDate()} - ${endMonth} ${end.getDate()}`;
}
