import { describe, expect, it } from "vitest";
import { validateRequest, validateTheme } from "../utils";

describe("validateTheme", () => {
  it('returns true for "light"', () => {
    expect(validateTheme("light")).toBe(true);
  });
  it('returns true for "dark"', () => {
    expect(validateTheme("dark")).toBe(true);
  });
  it("returns false for other values", () => {
    expect(validateTheme("blue")).toBe(false);
    expect(validateTheme("")).toBe(false);
    expect(validateTheme(undefined)).toBe(false);
  });
});

describe("validateRequest", () => {
  it("returns invalid with the requested theme if username is missing", () => {
    expect(validateRequest({ username: undefined, theme: "light" })).toEqual({
      valid: false,
      message: "Invalid parameter: user",
      theme: "light",
    });
  });
  it("returns invalid with the dark theme if theme is invalid", () => {
    expect(validateRequest({ username: "foo", theme: "blue" })).toEqual({
      valid: false,
      message: "Invalid parameter: theme",
      theme: "dark",
    });
  });
  it("reports the invalid theme first when both params are invalid", () => {
    expect(validateRequest({ username: undefined, theme: "blue" })).toEqual({
      valid: false,
      message: "Invalid parameter: theme",
      theme: "dark",
    });
  });
  it("returns valid with the narrowed values for correct input", () => {
    expect(validateRequest({ username: "foo", theme: "dark" })).toEqual({
      valid: true,
      username: "foo",
      theme: "dark",
    });
    expect(validateRequest({ username: "foo", theme: "light" })).toEqual({
      valid: true,
      username: "foo",
      theme: "light",
    });
  });
  it("defaults theme to dark when missing or empty", () => {
    for (const theme of [undefined, null, ""]) {
      expect(validateRequest({ username: "foo", theme })).toEqual({
        valid: true,
        username: "foo",
        theme: "dark",
      });
    }
  });
});
