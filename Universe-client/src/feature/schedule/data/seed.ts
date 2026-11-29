import { LessonItem } from "../types";
import { addDays, getStartOfWeek } from "../utils/weekHelpers";
import { formatMinutesToTime, toDateKey } from "../utils/lessonHelpers";

function buildScheduleSeed(): LessonItem[] {
  const now = new Date();
  const todayKey = toDateKey(now);
  const monday = getStartOfWeek(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  const activeStart = nowMinutes - 51;
  const activeEnd = nowMinutes + 38;
  const nextStart = activeEnd + 15;
  const nextEnd = nextStart + 90;
  const thirdStart = nextEnd + 15;
  const thirdEnd = thirdStart + 75;

  const todayLessons: LessonItem[] = [
    {
      id: "today-math",
      date: todayKey,
      title: "Mathematical Analysis",
      type: "Lecture",
      lecturer: "Dr. Alan Reed",
      location: "Aud. 310, building BD",
      startTime: formatMinutesToTime(activeStart),
      endTime: formatMinutesToTime(activeEnd),
      accentColor: "#8C1D2C",
    },
    {
      id: "today-physics",
      date: todayKey,
      title: "Physics Laboratory",
      type: "Laboratory",
      lecturer: "Harry Scott",
      location: "Aud. 320 BB",
      startTime: formatMinutesToTime(nextStart),
      endTime: formatMinutesToTime(nextEnd),
      accentColor: "#E5B552",
    },
    {
      id: "today-biology",
      date: todayKey,
      title: "Biology Laboratory",
      type: "Laboratory",
      lecturer: "Harry Scott",
      location: "Aud. 320 BB",
      startTime: formatMinutesToTime(thirdStart),
      endTime: formatMinutesToTime(thirdEnd),
      accentColor: "#6FBC4B",
    },
  ];

  const mondayKey = toDateKey(monday);
  const tuesdayKey = toDateKey(addDays(monday, 1));
  const wednesdayKey = toDateKey(addDays(monday, 2));
  const thursdayKey = toDateKey(addDays(monday, 3));
  const fridayKey = toDateKey(addDays(monday, 4));

  const otherDaysLessons: LessonItem[] = [
    {
      id: "mon-algo",
      date: mondayKey,
      title: "Algorithms & Data Structures",
      type: "Lecture",
      lecturer: "Prof. Elena Nowak",
      location: "Aud. 105, building A",
      startTime: "08:30",
      endTime: "10:00",
      accentColor: "#003C7D",
    },
    {
      id: "mon-physics",
      date: mondayKey,
      title: "Physics Laboratory",
      type: "Laboratory",
      lecturer: "Harry Scott",
      location: "Aud. 320 BB",
      startTime: "12:00",
      endTime: "13:30",
      accentColor: "#E5B552",
    },
    {
      id: "tue-db",
      date: tuesdayKey,
      title: "Database Systems",
      type: "Laboratory",
      lecturer: "Marek Kowalski",
      location: "Lab 214, building C",
      startTime: "10:15",
      endTime: "11:45",
      accentColor: "#6FBC4B",
    },
    {
      id: "wed-os",
      date: wednesdayKey,
      title: "Operating Systems",
      type: "Lecture",
      lecturer: "Dr. Janusz Zielinski",
      location: "Aud. 201, building BD",
      startTime: "11:00",
      endTime: "12:30",
      accentColor: "#8C1D2C",
    },
    {
      id: "thu-net",
      date: thursdayKey,
      title: "Computer Networks",
      type: "Laboratory",
      lecturer: "Anna Wisniewska",
      location: "Lab 118, building B",
      startTime: "13:45",
      endTime: "15:15",
      accentColor: "#E5B552",
    },
    {
      id: "fri-se",
      date: fridayKey,
      title: "Software Engineering",
      type: "Seminar",
      lecturer: "Piotr Kaminski",
      location: "Aud. 402, building A",
      startTime: "09:45",
      endTime: "11:15",
      accentColor: "#003C7D",
    },
  ].filter((lesson) => lesson.date !== todayKey);

  return [...todayLessons, ...otherDaysLessons];
}

export const SCHEDULE_SEED: LessonItem[] = buildScheduleSeed();
