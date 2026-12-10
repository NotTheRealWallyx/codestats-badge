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
  if (!username) {
    return { valid: false, status: 400, message: "Missing ?user=username" };
  }
  if (theme && !validateTheme(theme)) {
    return {
      valid: false,
      status: 400,
      message: 'Invalid theme. Only "light" or "dark" are supported.',
    };
  }
  return { valid: true };
}
