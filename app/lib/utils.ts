import type { Theme, ValidationResult } from "./types";

type ValidateRequestParams = {
  username?: string | null;
  theme?: string | null;
};

export function validateTheme(theme: unknown): theme is Theme {
  return theme === "light" || theme === "dark";
}

export function validateRequest({
  username,
  theme,
}: ValidateRequestParams): ValidationResult {
  const resolvedTheme = theme || "dark";
  if (!validateTheme(resolvedTheme)) {
    return {
      valid: false,
      message: "Invalid parameter: theme",
      theme: "dark",
    };
  }
  if (!username) {
    return {
      valid: false,
      message: "Invalid parameter: user",
      theme: resolvedTheme,
    };
  }
  return { valid: true, username, theme: resolvedTheme };
}
