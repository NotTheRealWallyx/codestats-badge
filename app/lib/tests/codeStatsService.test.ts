import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  getCodeStatsSVG,
  getDailyExperience,
  UserNotFoundError,
} from "../codeStatsService";

const fetchMock = vi.fn<typeof fetch>();

function mockResponse(data: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
  } as Response;
}

const mockUserData = {
  total_xp: 123456,
  languages: {
    JavaScript: { xps: 100000 },
    Python: { xps: 20000 },
    Ruby: { xps: 3000 },
    Go: { xps: 2000 },
    Rust: { xps: 1000 },
    PHP: { xps: 500 },
  },
};

const usernameUrlCases = [
  ["Wallyx", "https://codestats.net/api/users/Wallyx"],
  ["foo/../bar", "https://codestats.net/api/users/foo%2F..%2Fbar"],
  ["a b?x#y", "https://codestats.net/api/users/a%20b%3Fx%23y"],
];

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("getCodeStatsSVG", () => {
  it("should throw if username is missing", async () => {
    await expect(getCodeStatsSVG("")).rejects.toThrow();
  });

  it("should return SVG for a valid user", async () => {
    fetchMock.mockResolvedValueOnce(mockResponse(mockUserData));
    const svg = await getCodeStatsSVG("testuser");
    expect(svg).toContain("<svg");
    expect(svg).toContain("testuser");
    expect(svg).toContain("Total XP: 123,456");
  });

  it("should limit the number of languages in the SVG", async () => {
    fetchMock.mockResolvedValueOnce(mockResponse(mockUserData));
    const svg = await getCodeStatsSVG("testuser", { limit: 2 });
    const langLines = svg.match(/class="lang-line"/g) || [];
    expect(langLines.length).toBe(2);
  });

  it("should throw a generic error on API error", async () => {
    fetchMock.mockResolvedValueOnce(mockResponse(null, 500));
    const error = await getCodeStatsSVG("testuser").catch((e: unknown) => e);
    expect(error).toBeInstanceOf(Error);
    expect(error).not.toBeInstanceOf(UserNotFoundError);
  });

  it("should throw UserNotFoundError when Code::Stats returns 404", async () => {
    fetchMock.mockResolvedValueOnce(mockResponse(null, 404));
    await expect(getCodeStatsSVG("ghost")).rejects.toBeInstanceOf(
      UserNotFoundError,
    );
  });

  it("should propagate network errors", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("fetch failed"));
    await expect(getCodeStatsSVG("testuser")).rejects.toThrow("fetch failed");
  });

  it("should omit the border when borderless is true", async () => {
    fetchMock.mockResolvedValueOnce(mockResponse(mockUserData));
    const svg = await getCodeStatsSVG("testuser", { borderless: true });
    expect(svg).toContain('stroke="none"');
    expect(svg).not.toContain('stroke="#fff"');
  });

  it("should omit the border on compact badges when borderless is true", async () => {
    fetchMock.mockResolvedValueOnce(mockResponse(mockUserData));
    const svg = await getCodeStatsSVG("testuser", {
      compact: true,
      borderless: true,
    });
    expect(svg).toContain('stroke="none"');
    expect(svg).not.toContain('stroke="#fff"');
  });

  it.each(usernameUrlCases)(
    "should URL-encode username %j in the upstream request",
    async (username, expectedUrl) => {
      fetchMock.mockResolvedValueOnce(mockResponse(mockUserData));
      await getCodeStatsSVG(username);
      expect(fetchMock).toHaveBeenCalledWith(expectedUrl);
    },
  );
});

describe("getDailyExperience", () => {
  it.each(usernameUrlCases)(
    "should URL-encode username %j in the upstream request",
    async (username, expectedUrl) => {
      fetchMock.mockResolvedValueOnce(mockResponse({ dates: {} }));
      await getDailyExperience(username);
      expect(fetchMock).toHaveBeenCalledWith(expectedUrl);
    },
  );

  it("should throw an error if username is missing", async () => {
    await expect(getDailyExperience("")).rejects.toThrow("Missing username");
  });

  it("should return sorted daily experience", async () => {
    fetchMock.mockResolvedValueOnce(
      mockResponse({
        dates: {
          "2026-02-01": 100,
          "2026-02-03": 50,
          "2026-02-02": 200,
        },
      }),
    );

    const result = await getDailyExperience("testuser");
    expect(result).toEqual([
      { date: "2026-02-01", xp: 100 },
      { date: "2026-02-02", xp: 200 },
      { date: "2026-02-03", xp: 50 },
    ]);
  });

  it("should throw an error if fetch fails", async () => {
    fetchMock.mockResolvedValueOnce(mockResponse(null, 500));
    await expect(getDailyExperience("testuser")).rejects.toThrow(
      "Failed to fetch user data",
    );
  });

  it("should throw UserNotFoundError when Code::Stats returns 404", async () => {
    fetchMock.mockResolvedValueOnce(mockResponse(null, 404));
    await expect(getDailyExperience("ghost")).rejects.toBeInstanceOf(
      UserNotFoundError,
    );
  });
});
