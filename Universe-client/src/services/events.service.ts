import axios from "axios";
import { apiClient } from "./apiClient";

type EventCategory = "students" | "meetups";

interface EventAttendance {
  isJoined: boolean;
  attendeeCount: number;
  canJoinAt: string | null;
  participationVersion: number;
}

interface EventDetails {
  title: string;
  description: string;
  location: string;
  startsAt: string;
  endsAt: string;
}

export interface EventCard extends EventDetails, EventAttendance {
  id: string;
  category: EventCategory;
  rewardCoins: number;
}

export interface Participation extends EventAttendance {
  serverTime: string;
  coinsBalance: number;
}

export interface MentorRequest {
  id: string;
  title: string;
  description: string;
  status: "open" | "assigned" | "completed";
  createdAt: string;
  isAuthor: boolean;
  isHelper: boolean;
  authorName: string;
  helperName: string | null;
}

export interface MentorMessage {
  id: string;
  text: string;
  authorName: string;
  isMine: boolean;
  createdAt: string;
}

interface MentorDetails {
  title: string;
  description: string;
}

interface EventsError {
  message?: string;
  errors?: Record<string, string[]>;
  participation?: Participation;
}

export function getEventsError(error: unknown): {
  status?: number;
  message: string;
  participation?: Participation;
} {
  if (axios.isAxiosError<EventsError>(error)) {
    const data = error.response?.data;
    const validation = Object.values(data?.errors ?? {}).flat()[0];
    return {
      status: error.response?.status,
      participation: data?.participation,
      message: data?.message ?? validation ?? (
        error.response
          ? "Unable to complete this request. Please try again."
          : "Cannot reach server. Check your connection."
      ),
    };
  }
  return { message: "Something went wrong. Please try again." };
}

export const eventsService = {
  async getAll() {
    const { data } = await apiClient.get<{ events: EventCard[]; serverTime: string }>("/events");
    return data;
  },

  async createMeetup(payload: EventDetails) {
    const { data } = await apiClient.post<EventCard>("/events/meetups", payload);
    return data;
  },

  async join(id: string) {
    const { data } = await apiClient.post<Participation>(`/events/${id}/join`);
    return data;
  },

  async cancel(id: string, participationVersion: number) {
    const { data } = await apiClient.post<Participation>(`/events/${id}/cancel`, {
      participationVersion,
    });
    return data;
  },

  async getMentorRequests() {
    const { data } = await apiClient.get<MentorRequest[]>("/events/mentor-requests");
    return data;
  },

  async createMentorRequest(payload: MentorDetails) {
    const { data } = await apiClient.post<MentorRequest>("/events/mentor-requests", payload);
    return data;
  },

  async changeMentorRequest(id: string, action: "accept" | "complete") {
    const { data } = await apiClient.post<MentorRequest>(`/events/mentor-requests/${id}/${action}`);
    return data;
  },

  async getMentorMessages(id: string) {
    const { data } = await apiClient.get<MentorMessage[]>(`/events/mentor-requests/${id}/messages`);
    return data;
  },

  async sendMentorMessage(id: string, message: string) {
    const { data } = await apiClient.post<MentorMessage>(`/events/mentor-requests/${id}/messages`, {
      text: message,
    });
    return data;
  },
};
