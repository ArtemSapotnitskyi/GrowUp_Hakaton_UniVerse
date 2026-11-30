import { ProfileMenuSection, ProfileUser } from "../types/index";

export const MOCK_PROFILE_USER: ProfileUser = {
  fullName: "Maya Lindqvist",
  program: "BSc Mathematics · Year 2",
  studentId: "224470",
  coins: 233,
};

export const PROFILE_MENU_SECTIONS: ProfileMenuSection[] = [
  {
    id: "account",
    title: "Account",
    items: [
      {
        id: "notifications",
        label: "Notifications",
        icon: "bell",
      },
      {
        id: "privacy",
        label: "Privacy and data",
        icon: "shield",
      },
    ],
  },
  {
    id: "actions",
    title: "Actions",
    items: [
      {
        id: "report_problem",
        label: "Report a problem",
        icon: "flag",
      },
      {
        id: "help_faq",
        label: "Help & FAQ",
        icon: "help",
      },
      {
        id: "log_out",
        label: "Log out",
        icon: "logout",
      },
      {
        id: "delete_account",
        label: "Delete account",
        icon: "trash",
        variant: "danger",
      },
    ],
  },
];
