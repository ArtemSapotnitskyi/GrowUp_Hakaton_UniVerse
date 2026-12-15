import type { NotificationVariant } from "@/components/ui/NotificationBanner/NotificationBanner";
import type {
  EventCard,
  MentorMessage,
  MentorRequest,
  Participation,
} from "@/services/events.service";

export type { EventCard, MentorMessage, MentorRequest, Participation };

export type EventTabId = "students" | "mentors" | "meetups";

export type CreateModalMode = "mentors" | "meetups";

export interface EventTabConfig {
  id: EventTabId;
  label: string;
  emptyTitle: string;
  emptySubtitle: string;
}

export interface EventModalBanner {
  id: number;
  title: string;
  message: string;
  variant?: NotificationVariant;
}

export const EVENT_TABS: readonly EventTabConfig[] = [
  {
    id: "students",
    label: "Students",
    emptyTitle: "No university events yet",
    emptySubtitle: "New campus assemblies and activities will appear here.",
  },
  {
    id: "mentors",
    label: "Mentors",
    emptyTitle: "No help requests yet",
    emptySubtitle: "Ask another student for help or pick up an open request.",
  },
  {
    id: "meetups",
    label: "Meetups",
    emptyTitle: "No meetups yet",
    emptySubtitle: "Start a study session or casual campus hangout.",
  },
] as const;

export const MENTOR_REWARD_COINS = 30;
