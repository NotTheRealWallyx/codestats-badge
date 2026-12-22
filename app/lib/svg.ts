import type {
  DailyExperience,
  LanguageStat,
  Palette,
  SvgStyle,
  Theme,
} from "./types";

type Quartiles = [number, number, number];

export const LEVEL_FACTOR = 0.025;

export function calculateLevel(xp: number): number {
  return Math.floor(LEVEL_FACTOR * Math.sqrt(xp));
}

export function xpForLevel(level: number): number {
  return (level / LEVEL_FACTOR) ** 2;
}

export function formatNumber(num: number): string {
  return num.toLocaleString("en-US");
}

// Formats a Date as a "YYYY-MM-DD" key using its *local* calendar date,
// matching the plain calendar-date strings the Code::Stats API returns.
// Deliberately avoids toISOString(), which normalizes to UTC and can shift
// the date by a day depending on the server's timezone/time of day.
export function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const ACTIVITY_LEVEL_OPACITIES = [0.3, 0.55, 0.8, 1];

export function activityLevel(xp: number, quartiles: Quartiles): number {
  const [q1, q2, q3] = quartiles;
  if (xp <= q1) return 0;
  if (xp <= q2) return 1;
  if (xp <= q3) return 2;
  return 3;
}

export function activityQuartiles(nonZeroXPValues: number[]): Quartiles {
  const sorted = nonZeroXPValues.slice().sort((a, b) => a - b);
  const quantile = (q: number) =>
    sorted.length
      ? sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * q))]
      : 0;
  return [quantile(0.25), quantile(0.5), quantile(0.75)];
}

const THEMES: Record<Theme, Palette> = {
  dark: {
    background: "#0d1117",
    border: "#fff",
    title: "#58a6ff",
    text: "#c9d1d9",
    label: "#8b949e",
    progressBg: "#30363d",
    progress: "#58a6ff",
    square: "#4caf50",
    emptySquare: "#44444444",
  },
  light: {
    background: "#fff",
    border: "#0d1117",
    title: "#0969da",
    text: "#24292f",
    label: "#57606a",
    progressBg: "#d0d7de",
    progress: "#0969da",
    square: "#8bc34a",
    emptySquare: "#eeeeeeec",
  },
};

export function generateSVG(
  username: string,
  totalXP: number,
  topLangs: LanguageStat[],
  style: SvgStyle = {},
): string {
  const {
    showProgressBar = true,
    theme = "dark",
    showLangXP = false,
    borderless = false,
  } = style;

  const palette = THEMES[theme];

  const level = calculateLevel(totalXP);
  const currentLevelXP = xpForLevel(level);
  const nextLevelXP = xpForLevel(level + 1);
  const progressToNext = Math.max(0, nextLevelXP - totalXP);
  const progressPercentage = Math.min(
    100,
    Math.max(
      0,
      ((totalXP - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100,
    ),
  );

  const colWidth = 190;
  const rowHeight = 20;
  const progressBarOffset = showProgressBar ? 20 : 0;
  const langStartY = 95 + progressBarOffset;
  const numRows = Math.ceil(topLangs.length / 2);
  const baseHeight =
    langStartY + (numRows > 0 ? (numRows - 1) * rowHeight : 0) + 25;
  const svgHeight = baseHeight;

  const langLines = topLangs
    .map((lang, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 10 + col * colWidth;
      const y = langStartY + row * rowHeight;
      const value = showLangXP
        ? `${formatNumber(lang.xp)} XP`
        : `Level ${lang.level}`;
      return `<text x="${x}" y="${y}" font-size="14" fill="${palette.text}" class="lang-line">${lang.name}: ${value}</text>`;
    })
    .join("");

  return `
    <svg width="400" height="${svgHeight}" xmlns="http://www.w3.org/2000/svg">
      <style>
        text { font-family: Arial, sans-serif; }
        .title { font-weight: bold; }
      </style>
      <rect width="100%" height="100%" fill="${palette.background}" stroke="${borderless ? "none" : palette.border}" stroke-width="${borderless ? 0 : 1}" rx="5"/>
      <text x="50%" y="25" font-size="16" fill="${palette.title}" text-anchor="middle" class="title">Code::Stats</text>
      <text x="50%" y="45" font-size="14" fill="${palette.text}" text-anchor="middle">${username} (Level ${level} – ${formatNumber(progressToNext)} XP to next)</text>
      <text x="10" y="65" font-size="14" fill="${palette.label}">Total XP: ${formatNumber(totalXP)}</text>
      ${
        showProgressBar
          ? `<rect x="10" y="75" width="380" height="10" fill="${palette.progressBg}" rx="5"/>
             <rect x="10" y="75" width="${Math.round(3.8 * progressPercentage)}" height="10" fill="${palette.progress}" rx="5"/>`
          : ""
      }
      ${langLines}
    </svg>`;
}

export function generateCompactSVG(
  username: string,
  totalXP: number,
  style: Pick<SvgStyle, "theme" | "borderless"> = {},
): string {
  const { theme = "dark", borderless = false } = style;
  const palette = THEMES[theme];

  const badgeHeight = 20;
  const usernameText = username || "";
  const xpText = `Total XP: ${formatNumber(totalXP)}`;
  const text = `${usernameText} • ${xpText}`;
  const width = Math.max(80, text.length * 7 + 16);

  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${badgeHeight}">
      <rect width="100%" height="100%" fill="${palette.background}" stroke="${borderless ? "none" : palette.border}" stroke-width="${borderless ? 0 : 1}" rx="3"/>
      <text x="8" y="14" fill="${palette.text}" font-family="Verdana, Geneva, sans-serif" font-size="12">
        ${usernameText} • ${xpText}
      </text>
    </svg>
  `;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function generateErrorSVG(
  message: string,
  theme: Theme = "dark",
): string {
  const palette = THEMES[theme];
  const title = "Code::Stats";
  const titleWidth = title.length * 7 + 16;
  const messageWidth = message.length * 7 + 16;
  const width = titleWidth + messageWidth;

  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="20" role="img" aria-label="${escapeXml(`${title}: ${message}`)}">
      <rect width="100%" height="100%" fill="${palette.background}" stroke="${palette.border}" stroke-width="1" rx="3"/>
      <text x="8" y="14" fill="${palette.title}" font-family="Verdana, Geneva, sans-serif" font-size="12" font-weight="bold">${title}</text>
      <text x="${titleWidth}" y="14" fill="${palette.text}" font-family="Verdana, Geneva, sans-serif" font-size="12">${escapeXml(message)}</text>
    </svg>
  `;
}

export function generateActivitySVG(
  dailyExperience: DailyExperience[],
  theme: Theme = "light",
  today: Date = new Date(),
  borderless = false,
): string {
  const palette = THEMES[theme];
  const oneYearAgo = new Date(today);
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

  // Align start date to previous Monday
  const startDate = new Date(oneYearAgo);
  const startDay = startDate.getDay(); // Sunday = 0, Monday = 1, ..., Saturday = 6
  // If not Monday, go back to previous Monday
  const daysToMonday = startDay === 0 ? 6 : startDay - 1;
  startDate.setDate(startDate.getDate() - daysToMonday);

  // Filter experience to only include days >= startDate. Compared as
  // "YYYY-MM-DD" strings (not parsed as Dates) so this stays a plain local
  // calendar-date comparison — lexicographic order matches chronological
  // order for zero-padded ISO date strings.
  const startDateKey = formatDateKey(startDate);
  const filteredExperience = dailyExperience.filter(
    (day) => day.date >= startDateKey,
  );
  const experienceMap = new Map(
    filteredExperience.map((day) => [day.date, day.xp]),
  );

  const days: Date[] = [];
  for (let d = new Date(startDate); d <= today; d.setDate(d.getDate() + 1)) {
    days.push(new Date(d));
  }

  // Bucket non-zero activity days into quartiles for discrete opacity levels
  const nonZeroXPValues = Array.from(experienceMap.values()).filter(
    (xp) => xp > 0,
  );
  const quartiles = activityQuartiles(nonZeroXPValues);

  // Generate SVG squares based on daily experience
  const squares = days.map((date, index) => {
    const dayOfWeek = date.getDay();
    // Monday = 0, Sunday = 6 for row
    const row = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    const week = Math.floor(index / 7);
    const x = week * 15 + 10;
    const y = row * 15 + 30;

    const xp = experienceMap.get(formatDateKey(date)) || 0;

    if (xp === 0) {
      return `<rect x="${x}" y="${y}" width="13" height="13" rx="2" fill="${palette.emptySquare}" />`;
    }

    const opacity = ACTIVITY_LEVEL_OPACITIES[activityLevel(xp, quartiles)];

    return `<rect x="${x}" y="${y}" width="13" height="13" rx="2" fill="${palette.square}" fill-opacity="${opacity}" />`;
  });

  const svgWidth = Math.ceil(days.length / 7) * 15 + 20;
  const svgHeight = 105 + 40;

  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="${svgWidth}" height="${svgHeight}">
      <style>
        text { font-family: Arial, sans-serif; }
        .title { font-weight: bold; }
      </style>
      <rect width="100%" height="100%" fill="${palette.background}" stroke="${borderless ? "none" : palette.border}" stroke-width="${borderless ? 0 : 1}" rx="5"/>
      <text x="50%" y="20" font-size="16" fill="${palette.title}" text-anchor="middle" class="title">Activity</text>
      ${squares.join("\n")}
    </svg>
  `;
}
