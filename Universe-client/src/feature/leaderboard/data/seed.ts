import { LeaderboardEntry } from "../types/index";

export const SEASON_END_DATE = new Date(
  Date.now() + (122 * 24 + 4) * 60 * 60 * 1000,
).toISOString();

export const MOCK_LEADERBOARD: LeaderboardEntry[] = [
  {
    id: "1",
    rank: 1,
    userName: "math_wizard",
    coins: "2332",
    avatarUrl: "preset:owl",
  },
  {
    id: "2",
    rank: 2,
    userName: "night_fox",
    coins: "1023",
    avatarUrl: "preset:fox",
  },
  {
    id: "3",
    rank: 3,
    userName: "cosmo_k",
    coins: "932",
    avatarUrl: "preset:planet",
  },
  {
    id: "4",
    rank: 4,
    userName: "coffee_cat",
    coins: "900",
    avatarUrl: "preset:cat",
  },
  {
    id: "5",
    rank: 5,
    userName: "pixel_bear",
    coins: "832",
    avatarUrl: "preset:bear",
  },
  {
    id: "6",
    rank: 6,
    userName: "luna_spark",
    coins: "800",
    avatarUrl: "preset:spark",
  },
  {
    id: "7",
    rank: 7,
    userName: "ghost_dev",
    coins: "765",
    avatarUrl: "preset:ghost",
  },
  {
    id: "8",
    rank: 8,
    userName: "mars_09",
    coins: "723",
    avatarUrl: "preset:alien",
  },
  {
    id: "9",
    rank: 9,
    userName: "nova_study",
    coins: "712",
    avatarUrl: "preset:planet",
  },
  {
    id: "10",
    rank: 10,
    userName: "fox_tail",
    coins: "678",
    avatarUrl: "preset:fox",
  },
  {
    id: "11",
    rank: 11,
    userName: "owl_24",
    coins: "632",
    avatarUrl: "preset:owl",
  },
];

export const MOCK_CURRENT_USER_STATS = {
  id: "me",
  rank: 89,
  coins: "233",
};
