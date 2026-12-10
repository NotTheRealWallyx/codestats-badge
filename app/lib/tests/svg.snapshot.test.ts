import { describe, expect, it } from "vitest";
import {
  formatDateKey,
  generateActivitySVG,
  generateCompactSVG,
  generateSVG,
} from "../svg";
import type { DailyExperience, LanguageStat, SvgStyle, Theme } from "../types";

const SNAPSHOT_DIR = "./__snapshots__/svg";
const THEMES: Theme[] = ["dark", "light"];

const username = "Wallyx";
const totalXP = 1234567;
const topLangs: LanguageStat[] = [
  { name: "TypeScript", xp: 520000, level: 18 },
  { name: "Python", xp: 310000, level: 13 },
  { name: "JavaScript", xp: 180000, level: 10 },
  { name: "Markdown", xp: 95000, level: 7 },
  { name: "CSS", xp: 42000, level: 5 },
  { name: "Shell", xp: 8700, level: 2 },
];

type XpBadgeVariant = {
  name: string;
  langs: LanguageStat[];
  style: SvgStyle;
};

const xpBadgeVariants: XpBadgeVariant[] = [
  { name: "default", langs: topLangs, style: {} },
  {
    name: "no-progress-bar",
    langs: topLangs,
    style: { showProgressBar: false },
  },
  { name: "lang-xp", langs: topLangs, style: { showLangXP: true } },
  { name: "borderless", langs: topLangs, style: { borderless: true } },
  { name: "limit-3", langs: topLangs.slice(0, 3), style: {} },
];

describe("generateSVG snapshots", () => {
  const cases = THEMES.flatMap((theme) =>
    xpBadgeVariants.map((variant) => ({ theme, ...variant })),
  );

  it.each(cases)("$theme / $name", async ({ theme, name, langs, style }) => {
    const svg = generateSVG(username, totalXP, langs, { ...style, theme });
    await expect(svg).toMatchFileSnapshot(
      `${SNAPSHOT_DIR}/badge-${theme}-${name}.svg`,
    );
  });
});

const borderCases = THEMES.flatMap((theme) => [
  { theme, borderless: false, name: "default" },
  { theme, borderless: true, name: "borderless" },
]);

describe("generateCompactSVG snapshots", () => {
  it.each(borderCases)(
    "$theme / $name",
    async ({ theme, borderless, name }) => {
      const svg = generateCompactSVG(username, totalXP, { theme, borderless });
      await expect(svg).toMatchFileSnapshot(
        `${SNAPSHOT_DIR}/compact-${theme}-${name}.svg`,
      );
    },
  );
});

// Built from local calendar dates (like generateActivitySVG itself), so the
// rendered grid is the same in every timezone.
const today = new Date(2026, 0, 15);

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

const dailyExperience = buildDailyExperience();

describe("generateActivitySVG snapshots", () => {
  it.each(borderCases)(
    "$theme / $name",
    async ({ theme, borderless, name }) => {
      const svg = generateActivitySVG(
        dailyExperience,
        theme,
        today,
        borderless,
      );
      await expect(svg).toMatchFileSnapshot(
        `${SNAPSHOT_DIR}/activity-${theme}-${name}.svg`,
      );
    },
  );
});
