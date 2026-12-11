import { formatDateKey } from "../svg";
import type { DailyExperience, LanguageStat } from "../types";

export const username = "Wallyx";
export const totalXP = 1234567;
export const topLangs: LanguageStat[] = [
  { name: "TypeScript", xp: 520000, level: 18 },
  { name: "Python", xp: 310000, level: 13 },
  { name: "JavaScript", xp: 180000, level: 10 },
  { name: "Markdown", xp: 95000, level: 7 },
  { name: "CSS", xp: 42000, level: 5 },
  { name: "Shell", xp: 8700, level: 2 },
];

// Built from local calendar dates (like generateActivitySVG itself), so the
// rendered grid is the same in every timezone.
export const today = new Date(2026, 0, 15);

const buildDailyExperience = (): DailyExperience[] => {
  const days: DailyExperience[] = [];
  for (let offset = 0; offset < 380; offset++) {
    if (offset % 4 === 0) continue;
    const date = new Date(today);
    date.setDate(date.getDate() - offset);
    days.push({ date: formatDateKey(date), xp: ((offset * 37) % 500) + 1 });
  }
  return days;
};

export const dailyExperience = buildDailyExperience();
