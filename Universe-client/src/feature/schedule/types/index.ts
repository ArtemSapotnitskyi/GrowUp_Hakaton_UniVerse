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
}

export interface LessonRuntimeInfo {
  status: LessonStatus;
  progress: number;
  minutesLeft: number;
  remainingMs: number;
}

export interface ActiveLessonCardProps {
  lesson: LessonItem;
  progress: number;
  minutesLeft: number;
  remainingMs: number;
  currentTime: string;
  isActiveScreen: boolean;
  onCheckInPress: (lesson: LessonItem) => void;
  onRoutePress: (lesson: LessonItem) => void;
}

export interface LessonCardProps {
  lesson: LessonItem;
  status: Exclude<LessonStatus, "now">;
  onRoutePress: (lesson: LessonItem) => void;
}
