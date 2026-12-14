export interface WeekDayItem {
  key: string;
  label: string;
  date: Date;
}

export interface WeekSelectorProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  onPrevWeek: () => void;
  onNextWeek: () => void;
}

export type LessonStatus = "now" | "upcoming" | "past";

export interface LessonItem {
  id: string;
  date: string;
  title: string;
  type: string;
  lecturer: string;
  location: string;
  startTime: string;
  endTime: string;
  accentColor: string;
  rewardCoins?: number;
  buildingLatitude?: number;
  buildingLongitude?: number;
  allowedRadiusMeters?: number;
  geoVerified?: boolean;
  checkedIn?: boolean;
}

export interface LessonRuntimeInfo {
  status: LessonStatus;
  progress: number;
  minutesLeft: number;
  minutesUntilStart: number;
  remainingMs: number;
}

export interface FeaturedLessonEntry {
  lesson: LessonItem;
  status: Exclude<LessonStatus, "past">;
  runtime: LessonRuntimeInfo;
}

export interface RegularLessonEntry {
  lesson: LessonItem;
  status: Exclude<LessonStatus, "now">;
}

export interface OrganizedDaySchedule {
  featured: FeaturedLessonEntry | null;
  regular: RegularLessonEntry[];
}

export interface ActiveLessonCardProps {
  lesson: LessonItem;
  status: Exclude<LessonStatus, "past">;
  progress: number;
  minutesLeft: number;
  minutesUntilStart: number;
  remainingMs: number;
  currentTime: string;
  isActiveScreen: boolean;
  isCheckingIn?: boolean;
  onCheckInPress: (lesson: LessonItem) => void;
  onRoutePress: (lesson: LessonItem) => void;
}

export interface LessonCardProps {
  lesson: LessonItem;
  status: Exclude<LessonStatus, "now">;
  onRoutePress: (lesson: LessonItem) => void;
}
