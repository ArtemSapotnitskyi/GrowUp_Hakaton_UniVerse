import { apiClient } from "./apiClient";
import {
  AnnouncementCategory,
  AnnouncementFilterTab,
  CampusAnnouncement,
} from "@/feature/announcements/types";

interface AnnouncementDto {
  id: string;
  title: string;
  subtitle: string;
  body: string;
  category: AnnouncementCategory;
  department: string;
  publishedAt: string;
  effectiveTime?: string | null;
  location?: string | null;
  isUnread: boolean;
}

interface AnnouncementsListDto {
  unreadCount: number;
  items: AnnouncementDto[];
}

function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const minutes = Math.max(1, Math.floor(diffMs / 60_000));

  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;

  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;

  return new Date(isoDate).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
  });
}

function mapDto(dto: AnnouncementDto): CampusAnnouncement {
  return {
    id: dto.id,
    title: dto.title,
    subtitle: dto.subtitle,
    body: dto.body,
    category: dto.category,
    department: dto.department,
    publishedAt: formatRelativeTime(dto.publishedAt),
    effectiveTime: dto.effectiveTime ?? undefined,
    location: dto.location ?? undefined,
    isUnread: dto.isUnread,
  };
}

export const announcementsService = {
  async getAll(category: AnnouncementFilterTab = "all"): Promise<{
    unreadCount: number;
    items: CampusAnnouncement[];
  }> {
    const { data } = await apiClient.get<AnnouncementsListDto>(
      "/announcements",
      {
        params: category === "all" ? undefined : { category },
      },
    );

    return {
      unreadCount: data.unreadCount,
      items: data.items.map(mapDto),
    };
  },

  async getLatest(): Promise<CampusAnnouncement | null> {
    const response = await apiClient.get<AnnouncementDto>(
      "/announcements/latest",
    );

    if (response.status === 204 || !response.data) {
      return null;
    }

    return mapDto(response.data);
  },

  async markAsRead(id: string): Promise<void> {
    await apiClient.post(`/announcements/${id}/read`);
  },

  async markAllAsRead(): Promise<number> {
    const { data } = await apiClient.post<{ markedCount: number }>(
      "/announcements/read-all",
    );
    return data.markedCount;
  },
};
