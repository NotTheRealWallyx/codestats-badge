import { describe, expect, it } from "vitest";
import { generateActivitySVG, generateCompactSVG, generateSVG } from "../svg";
import {
  dailyExperience,
  today,
  topLangs,
  totalXP,
  username,
} from "./fixtures";

// These are the showcase images used by the website and README.
// Regenerate them with `npm run badges:generate` after changing a badge design.
const PUBLIC_BADGES_DIR = "../../../public/badges";

type PublicBadge = {
  file: string;
  render: () => string;
};

const publicBadges: PublicBadge[] = [
  {
    file: "default-badge.svg",
    render: () => generateSVG(username, totalXP, topLangs, { theme: "dark" }),
  },
  {
    file: "light-badge.svg",
    render: () => generateSVG(username, totalXP, topLangs, { theme: "light" }),
  },
  {
    file: "no-progress-bar-badge.svg",
    render: () =>
      generateSVG(username, totalXP, topLangs, {
        theme: "dark",
        showProgressBar: false,
      }),
  },
  {
    file: "xp-badge.svg",
    render: () =>
      generateSVG(username, totalXP, topLangs, {
        theme: "dark",
        showLangXP: true,
      }),
  },
  {
    file: "limit-badge.svg",
    render: () =>
      generateSVG(username, totalXP, topLangs.slice(0, 3), { theme: "dark" }),
  },
  {
    file: "compact-badge.svg",
    render: () => generateCompactSVG(username, totalXP, { theme: "dark" }),
  },
  {
    file: "borderless-badge.svg",
    render: () =>
      generateSVG(username, totalXP, topLangs, {
        theme: "dark",
        borderless: true,
      }),
  },
  {
    file: "activity.svg",
    render: () => generateActivitySVG(dailyExperience, "dark", today, false),
  },
  {
    file: "activity-light.svg",
    render: () => generateActivitySVG(dailyExperience, "light", today, false),
  },
  {
    file: "activity-borderless.svg",
    render: () => generateActivitySVG(dailyExperience, "dark", today, true),
  },
];

describe("public/badges examples are up to date", () => {
  it.each(publicBadges)("$file", async ({ file, render }) => {
    await expect(render()).toMatchFileSnapshot(`${PUBLIC_BADGES_DIR}/${file}`);
  });
});
