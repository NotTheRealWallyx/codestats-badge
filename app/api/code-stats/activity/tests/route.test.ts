import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../../../lib/codeStatsService", async (importOriginal) => ({
  ...(await importOriginal<
    typeof import("../../../../lib/codeStatsService")
  >()),
  getDailyExperience: vi.fn(() => [
    { date: "2026-02-01", xp: 100 },
    { date: "2026-02-02", xp: 200 },
    { date: "2026-02-03", xp: 50 },
  ]),
}));

vi.mock("../../../../lib/svg", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../../../lib/svg")>()),
  generateActivitySVG: vi.fn(() => "<svg>mocked</svg>"),
}));

import {
  getDailyExperience as getDailyExperienceImpl,
  UserNotFoundError,
} from "@/app/lib/codeStatsService";
import { generateActivitySVG } from "@/app/lib/svg";
import { GET } from "../route";

const getDailyExperience = vi.mocked(getDailyExperienceImpl);

function createRequest(url: string): Request {
  return new Request(url);
}

async function expectErrorBadge(res: Response, message: string) {
  expect(res.status).toBe(200);
  expect(res.headers.get("Content-Type")).toBe("image/svg+xml");
  expect(res.headers.get("Cache-Control")).toBe("s-maxage=60");
  expect(res.headers.get("X-Error")).toBe(message);
  const body = await res.text();
  expect(body).toContain("<svg");
  expect(body).toContain(message);
}

describe("GET /api/code-stats/activity", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns an error badge if user is missing", async () => {
    const req = createRequest("http://localhost/api/code-stats/activity");
    const res = await GET(req);
    await expectErrorBadge(res, "Invalid parameter: user");
    expect(getDailyExperience).not.toHaveBeenCalled();
  });

  it("returns an error badge if theme is invalid", async () => {
    const req = createRequest(
      "http://localhost/api/code-stats/activity?user=testuser&theme=blue",
    );
    const res = await GET(req);
    await expectErrorBadge(res, "Invalid parameter: theme");
    expect(getDailyExperience).not.toHaveBeenCalled();
  });

  it("returns SVG if user is provided", async () => {
    const req = createRequest(
      "http://localhost/api/code-stats/activity?user=testuser",
    );
    const res = await GET(req);

    expect(getDailyExperience).toHaveBeenCalledWith("testuser");
    expect(generateActivitySVG).toHaveBeenCalledWith(
      [
        { date: "2026-02-01", xp: 100 },
        { date: "2026-02-02", xp: 200 },
        { date: "2026-02-03", xp: 50 },
      ],
      "dark",
      expect.any(Date),
      false,
    );

    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toBe("image/svg+xml");
    const body = await res.text();
    expect(body).toBe("<svg>mocked</svg>");
  });

  it("returns SVG with light theme if theme is set to light", async () => {
    const req = createRequest(
      "http://localhost/api/code-stats/activity?user=testuser&theme=light",
    );
    const res = await GET(req);

    expect(getDailyExperience).toHaveBeenCalledWith("testuser");
    expect(generateActivitySVG).toHaveBeenCalledWith(
      [
        { date: "2026-02-01", xp: 100 },
        { date: "2026-02-02", xp: 200 },
        { date: "2026-02-03", xp: 50 },
      ],
      "light",
      expect.any(Date),
      false,
    );

    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toBe("image/svg+xml");
    const body = await res.text();
    expect(body).toBe("<svg>mocked</svg>");
  });

  it("returns SVG with borderless=true if borderless is set to true", async () => {
    const req = createRequest(
      "http://localhost/api/code-stats/activity?user=testuser&borderless=true",
    );
    const res = await GET(req);

    expect(getDailyExperience).toHaveBeenCalledWith("testuser");
    expect(generateActivitySVG).toHaveBeenCalledWith(
      [
        { date: "2026-02-01", xp: 100 },
        { date: "2026-02-02", xp: 200 },
        { date: "2026-02-03", xp: 50 },
      ],
      "dark",
      expect.any(Date),
      true,
    );

    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toBe("image/svg+xml");
    const body = await res.text();
    expect(body).toBe("<svg>mocked</svg>");
  });

  it("defaults borderless to false if not set", async () => {
    const req = createRequest(
      "http://localhost/api/code-stats/activity?user=testuser",
    );
    const res = await GET(req);

    expect(generateActivitySVG).toHaveBeenCalledWith(
      [
        { date: "2026-02-01", xp: 100 },
        { date: "2026-02-02", xp: 200 },
        { date: "2026-02-03", xp: 50 },
      ],
      "dark",
      expect.any(Date),
      false,
    );

    expect(res.status).toBe(200);
  });

  it("returns a 'User not found' badge when the user does not exist", async () => {
    getDailyExperience.mockRejectedValueOnce(new UserNotFoundError("testuser"));
    const req = createRequest(
      "http://localhost/api/code-stats/activity?user=testuser",
    );
    const res = await GET(req);
    await expectErrorBadge(res, "User not found");
  });

  it("returns a 'Code::Stats unavailable' badge on other errors", async () => {
    getDailyExperience.mockRejectedValueOnce(new Error("fail"));
    const req = createRequest(
      "http://localhost/api/code-stats/activity?user=testuser",
    );
    const res = await GET(req);
    await expectErrorBadge(res, "Code::Stats unavailable");
  });
});
