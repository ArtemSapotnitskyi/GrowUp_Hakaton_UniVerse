import type { EventCard, MentorRequest } from "../types";

const CANCEL_CUTOFF_MS = 30 * 60 * 1000;

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
});

function toValidDate(value: string | number | Date): Date | null {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDotDate(value: string | number | Date): string {
  const date = toValidDate(value);
  if (!date) return "—";
  return dateFormatter.format(date).replace(/\//g, ".");
}

export function formatTime(value: string | number | Date): string {
  const date = toValidDate(value);
  if (!date) return "--:--";
  return timeFormatter.format(date);
}

export function formatEventTimeRange(startsAt: string, endsAt: string): string {
  const startDate = toValidDate(startsAt);
  const endDate = toValidDate(endsAt);
  if (!startDate || !endDate) return "—";

  const startStr = formatDotDate(startDate);
  const endStr = formatDotDate(endDate);
  const range = `${formatTime(startDate)}-${formatTime(endDate)}`;

  return endStr !== startStr ? `${range} (${endStr})` : range;
}

export function formatMessageTime(iso: string): string {
  const date = toValidDate(iso);
  if (!date) return "";
  return `${formatDotDate(date)} · ${formatTime(date)}`;
}

export function formatCooldown(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function parseServerOffset(
  serverTime: string,
  receivedAt = Date.now(),
): number | null {
  const parsed = Date.parse(serverTime);
  if (!Number.isFinite(parsed)) return null;
  return parsed - receivedAt;
}

export function parseLocalDateTime(day: string, time: string): Date | null {
  const dateParts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day.trim());
  const timeParts = /^(\d{2}):(\d{2})$/.exec(time.trim());
  if (!dateParts || !timeParts) return null;

  const year = Number(dateParts[1]);
  const month = Number(dateParts[2]);
  const date = Number(dateParts[3]);
  const hours = Number(timeParts[1]);
  const minutes = Number(timeParts[2]);

  const value = new Date(year, month - 1, date, hours, minutes, 0, 0);
  if (
    value.getFullYear() !== year ||
    value.getMonth() !== month - 1 ||
    value.getDate() !== date ||
    value.getHours() !== hours ||
    value.getMinutes() !== minutes
  ) {
    return null;
  }

  return value;
}

export function upsertEvent(
  events: EventCard[],
  updated: EventCard,
): EventCard[] {
  const exists = events.some((item) => item.id === updated.id);
  const next = exists
    ? events.map((item) => (item.id === updated.id ? updated : item))
    : [...events, updated];

  return [...next].sort((a, b) => {
    const timeA = Date.parse(a.startsAt);
    const timeB = Date.parse(b.startsAt);
    return (
      (Number.isFinite(timeA) ? timeA : 0) -
      (Number.isFinite(timeB) ? timeB : 0)
    );
  });
}

export function upsertMentorRequest(
  requests: MentorRequest[],
  updated: MentorRequest,
): MentorRequest[] {
  if (!requests.some((item) => item.id === updated.id)) {
    return [updated, ...requests];
  }
  return requests.map((item) => (item.id === updated.id ? updated : item));
}

export interface EventActionState {
  label: string;
  disabled: boolean;
  isCancel: boolean;
  isCooldown: boolean;
  isClosed: boolean;
  cancelDeadlineText: string | null;
}

export function getEventActionState(
  event: EventCard,
  serverNow: number,
): EventActionState {
  const startMs = Date.parse(event.startsAt);
  const endMs = Date.parse(event.endsAt);
  const hasValidRange = Number.isFinite(startMs) && Number.isFinite(endMs);

  const cancelClosesAt = hasValidRange ? startMs - CANCEL_CUTOFF_MS : 0;
  const isEnded = hasValidRange && serverNow >= endMs;
  const isClosed = hasValidRange
    ? event.isJoined
      ? serverNow >= cancelClosesAt
      : serverNow >= startMs
    : false;

  const canJoinMs = event.canJoinAt ? Date.parse(event.canJoinAt) : Number.NaN;
  const remainingSec =
    !event.isJoined && Number.isFinite(canJoinMs)
      ? Math.max(0, Math.ceil((canJoinMs - serverNow) / 1000))
      : 0;
  const isCooldown = remainingSec > 0;

  let label = event.isJoined
    ? "Cancel"
    : isCooldown
      ? `Join ${formatCooldown(remainingSec)}`
      : "Join";

  if (isEnded) {
    label = "Ended";
  } else if (isClosed) {
    label = event.isJoined ? "Cancel closed" : "Join closed";
  }

  const cancelDeadlineText =
    event.isJoined && !isClosed && hasValidRange
      ? `Cancel before ${formatTime(cancelClosesAt)} on ${formatDotDate(cancelClosesAt)}`
      : null;

  return {
    label,
    disabled: isCooldown || isClosed || isEnded,
    isCancel: event.isJoined && !isClosed && !isEnded,
    isCooldown,
    isClosed: isClosed || isEnded,
    cancelDeadlineText,
  };
}
