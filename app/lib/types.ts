export type Theme = "light" | "dark";

export type ValidationResult =
  | { valid: true }
  | { valid: false; status: number; message: string };
