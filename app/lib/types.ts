export type Theme = "light" | "dark";

export type ValidationResult =
  | { valid: true; username: string; theme: Theme }
  | { valid: false; status: number; message: string };

export type LanguageStat = {
  name: string;
  xp: number;
  level: number;
};

export type DailyExperience = {
  date: string;
  xp: number;
};

export type SvgStyle = {
  showProgressBar?: boolean;
  theme?: Theme;
  showLangXP?: boolean;
  borderless?: boolean;
};

export type CodeStatsLanguage = {
  xps: number;
  new_xps: number;
};

export type CodeStatsMachine = {
  xps: number;
  new_xps: number;
};

export type CodeStatsUserResponse = {
  user: string;
  total_xp: number;
  new_xp: number;
  machines: Record<string, CodeStatsMachine>;
  languages: Record<string, CodeStatsLanguage>;
  dates: Record<string, number>;
};

export type BadgeOptions = SvgStyle & {
  limit?: string | number | null;
  compact?: boolean;
};

export type Palette = {
  background: string;
  border: string;
  title: string;
  text: string;
  label: string;
  progressBg: string;
  progress: string;
  square: string;
  emptySquare: string;
};
