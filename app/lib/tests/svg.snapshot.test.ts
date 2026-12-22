import { describe, expect, it } from "vitest";
import {
  generateActivitySVG,
  generateCompactSVG,
  generateErrorSVG,
  generateSVG,
} from "../svg";
import type { LanguageStat, SvgStyle, Theme } from "../types";
import {
  dailyExperience,
  today,
  topLangs,
  totalXP,
  username,
} from "./fixtures";

const SNAPSHOT_DIR = "./__snapshots__/svg";
const THEMES: Theme[] = ["dark", "light"];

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

describe("generateErrorSVG snapshots", () => {
  it.each(THEMES)("%s", async (theme) => {
    const svg = generateErrorSVG("User not found", theme);
    await expect(svg).toMatchFileSnapshot(`${SNAPSHOT_DIR}/error-${theme}.svg`);
  });
});
