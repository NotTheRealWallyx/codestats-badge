import { calculateLevel, generateCompactSVG, generateSVG } from "./svg";
import type {
  BadgeOptions,
  CodeStatsUserResponse,
  DailyExperience,
  LanguageStat,
} from "./types";

function userApiUrl(username: string): string {
  return `https://codestats.net/api/users/${encodeURIComponent(username)}`;
}

export class UserNotFoundError extends Error {
  constructor(username: string) {
    super(`Code::Stats user "${username}" not found`);
    this.name = "UserNotFoundError";
  }
}

async function fetchUser(username: string): Promise<CodeStatsUserResponse> {
  const response = await fetch(userApiUrl(username));
  if (response.status === 404) {
    throw new UserNotFoundError(username);
  }
  if (!response.ok) {
    throw new Error("Failed to fetch user data");
  }
  return response.json();
}

export async function getCodeStatsSVG(
  username: string,
  options: BadgeOptions = {},
): Promise<string> {
  if (!username) throw new Error("Missing username");
  const {
    limit = 6,
    showProgressBar = true,
    theme = "dark",
    showLangXP = false,
    compact = false,
    borderless = false,
  } = options;

  const langLimit = Math.max(
    1,
    Math.min(20, Number.parseInt(String(limit), 10) || 6),
  );
  const data = await fetchUser(username);
  const totalXP = data.total_xp;
  const languages: LanguageStat[] = Object.entries(data.languages)
    .map(([name, info]) => ({
      name,
      xp: info.xps,
      level: calculateLevel(info.xps),
    }))
    .sort((a, b) => b.xp - a.xp)
    .slice(0, langLimit);

  if (compact) {
    return generateCompactSVG(username, totalXP, { theme, borderless });
  }

  return generateSVG(username, totalXP, languages, {
    showProgressBar,
    theme,
    showLangXP,
    borderless,
  });
}

export async function getDailyExperience(
  username: string,
): Promise<DailyExperience[]> {
  if (!username) throw new Error("Missing username");

  const data = await fetchUser(username);
  const dailyExperience = Object.entries(data.dates).map(([date, xp]) => ({
    date,
    xp,
  }));

  return dailyExperience.sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  );
}
