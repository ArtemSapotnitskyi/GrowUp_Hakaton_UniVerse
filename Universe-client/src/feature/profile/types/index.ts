export type ProfileActionId =
  | "notifications"
  | "privacy"
  | "report_problem"
  | "help_faq"
  | "log_out"
  | "delete_account";

export type ProfileIconName =
  | "bell"
  | "shield"
  | "flag"
  | "help"
  | "logout"
  | "trash";

export type ProfileRowVariant = "default" | "danger";

export interface ProfileMenuItem {
  id: ProfileActionId;
  label: string;
  icon: ProfileIconName;
  variant?: ProfileRowVariant;
}

export interface ProfileMenuSection {
  id: string;
  title: string;
  items: ProfileMenuItem[];
}

export interface ProfileUser {
  fullName: string;
  program: string;
  studentId: string;
  coins: number;
  avatarUrl?: string;
}
