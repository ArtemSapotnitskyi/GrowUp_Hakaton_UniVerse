export type AnnouncementCategory =
  | "urgent"
  | "campus"
  | "academic"
  | "services";

export type AnnouncementFilterTab = "all" | AnnouncementCategory;

export interface CampusAnnouncement {
  id: string;
  title: string;
  subtitle: string;
  body: string;
  category: AnnouncementCategory;
  department: string;
  publishedAt: string;
  effectiveTime?: string;
  location?: string;
  isUnread?: boolean;
}
