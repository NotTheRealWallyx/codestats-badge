export type Theme = "light" | "dark";

export type ValidationResult =
  | { valid: true }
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
