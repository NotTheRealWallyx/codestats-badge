import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../../lib/codeStatsService", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../../lib/codeStatsService")>()),
  getCodeStatsSVG: vi.fn(),
}));

import {
  getCodeStatsSVG as getCodeStatsSVGImpl,
  UserNotFoundError,
} from "@/app/lib/codeStatsService";
import { GET } from "../route";

const getCodeStatsSVG = vi.mocked(getCodeStatsSVGImpl);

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
  return body;
}

describe("GET handler", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns an error badge if user is missing", async () => {
    const req = createRequest("http://localhost/api/code-stats");
    const res = await GET(req);
    await expectErrorBadge(res, "Invalid parameter: user");
    expect(getCodeStatsSVG).not.toHaveBeenCalled();
  });

  it("renders the error badge in the requested theme", async () => {
    const req = createRequest("http://localhost/api/code-stats?theme=light");
    const res = await GET(req);
    const body = await expectErrorBadge(res, "Invalid parameter: user");
    expect(body).toContain('fill="#fff"');
  });

  it("returns SVG if user is provided", async () => {
    getCodeStatsSVG.mockResolvedValue("<svg>test</svg>");
    const req = createRequest(
      "http://localhost/api/code-stats?user=testuser&limit=2",
    );
    const res = await GET(req);
    expect(getCodeStatsSVG).toHaveBeenCalledWith("testuser", {
      limit: "2",
      showProgressBar: true,
      theme: "dark",
      showLangXP: false,
      compact: false,
      borderless: false,
    });
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toBe("image/svg+xml");
    expect(res.headers.get("Content-Disposition")).toBe(
      'inline; filename="badge.svg"',
    );
    expect(res.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(res.headers.get("Cache-Control")).toBe("s-maxage=3600");
    const body = await res.text();
    expect(body).toBe("<svg>test</svg>");
  });

  it("returns a 'User not found' badge when the user does not exist", async () => {
    getCodeStatsSVG.mockRejectedValue(new UserNotFoundError("testuser"));
    const req = createRequest("http://localhost/api/code-stats?user=testuser");
    const res = await GET(req);
    await expectErrorBadge(res, "User not found");
  });

  it("returns a 'Code::Stats unavailable' badge on other errors", async () => {
    getCodeStatsSVG.mockRejectedValue(new Error("fail"));
    const req = createRequest("http://localhost/api/code-stats?user=testuser");
    const res = await GET(req);
    await expectErrorBadge(res, "Code::Stats unavailable");
  });

  it("passes showProgressBar=false as boolean false", async () => {
    getCodeStatsSVG.mockResolvedValue("<svg>test</svg>");
    const req = createRequest(
      "http://localhost/api/code-stats?user=testuser&showProgressBar=false",
    );
    await GET(req);
    expect(getCodeStatsSVG).toHaveBeenCalledWith("testuser", {
      showProgressBar: false,
      limit: null,
      theme: "dark",
      showLangXP: false,
      compact: false,
      borderless: false,
    });
  });

  it("passes showProgressBar=true as boolean true", async () => {
    getCodeStatsSVG.mockResolvedValue("<svg>test</svg>");
    const req = createRequest(
      "http://localhost/api/code-stats?user=testuser&showProgressBar=true",
    );
    await GET(req);
    expect(getCodeStatsSVG).toHaveBeenCalledWith("testuser", {
      showProgressBar: true,
      limit: null,
      theme: "dark",
      showLangXP: false,
      compact: false,
      borderless: false,
    });
  });

  it("defaults showProgressBar to true if not set", async () => {
    getCodeStatsSVG.mockResolvedValue("<svg>test</svg>");
    const req = createRequest("http://localhost/api/code-stats?user=testuser");
    await GET(req);
    expect(getCodeStatsSVG).toHaveBeenCalledWith("testuser", {
      showProgressBar: true,
      limit: null,
      theme: "dark",
      showLangXP: false,
      compact: false,
      borderless: false,
    });
  });

  it("defaults compact to false if not set", async () => {
    getCodeStatsSVG.mockResolvedValue("<svg>test</svg>");
    const req = createRequest("http://localhost/api/code-stats?user=testuser");
    await GET(req);
    expect(getCodeStatsSVG).toHaveBeenCalledWith("testuser", {
      showProgressBar: true,
      limit: null,
      theme: "dark",
      showLangXP: false,
      compact: false,
      borderless: false,
    });
  });

  it("passes theme if provided", async () => {
    getCodeStatsSVG.mockResolvedValue("<svg>test</svg>");
    const req = createRequest(
      "http://localhost/api/code-stats?user=testuser&theme=light",
    );
    await GET(req);
    expect(getCodeStatsSVG).toHaveBeenCalledWith("testuser", {
      showProgressBar: true,
      limit: null,
      theme: "light",
      showLangXP: false,
      compact: false,
      borderless: false,
    });
  });

  it("defaults theme to dark if not provided", async () => {
    getCodeStatsSVG.mockResolvedValue("<svg>test</svg>");
    const req = createRequest("http://localhost/api/code-stats?user=testuser");
    await GET(req);
    expect(getCodeStatsSVG).toHaveBeenCalledWith("testuser", {
      showProgressBar: true,
      limit: null,
      theme: "dark",
      showLangXP: false,
      compact: false,
      borderless: false,
    });
  });

  it("passes showLangXP if provided", async () => {
    getCodeStatsSVG.mockResolvedValue("<svg>test</svg>");
    const req = createRequest(
      "http://localhost/api/code-stats?user=testuser&showLangXP=true",
    );
    await GET(req);
    expect(getCodeStatsSVG).toHaveBeenCalledWith("testuser", {
      showProgressBar: true,
      limit: null,
      theme: "dark",
      showLangXP: true,
      compact: false,
      borderless: false,
    });
  });

  it("passes compact if provided", async () => {
    getCodeStatsSVG.mockResolvedValue("<svg>test</svg>");
    const req = createRequest(
      "http://localhost/api/code-stats?user=testuser&compact=true",
    );
    await GET(req);
    expect(getCodeStatsSVG).toHaveBeenCalledWith("testuser", {
      showProgressBar: true,
      limit: null,
      theme: "dark",
      showLangXP: false,
      compact: true,
      borderless: false,
    });
  });

  it("passes borderless if provided", async () => {
    getCodeStatsSVG.mockResolvedValue("<svg>test</svg>");
    const req = createRequest(
      "http://localhost/api/code-stats?user=testuser&borderless=true",
    );
    await GET(req);
    expect(getCodeStatsSVG).toHaveBeenCalledWith("testuser", {
      showProgressBar: true,
      limit: null,
      theme: "dark",
      showLangXP: false,
      compact: false,
      borderless: true,
    });
  });

  it("defaults borderless to false if not set", async () => {
    getCodeStatsSVG.mockResolvedValue("<svg>test</svg>");
    const req = createRequest("http://localhost/api/code-stats?user=testuser");
    await GET(req);
    expect(getCodeStatsSVG).toHaveBeenCalledWith("testuser", {
      showProgressBar: true,
      limit: null,
      theme: "dark",
      showLangXP: false,
      compact: false,
      borderless: false,
    });
  });

  it("returns a dark error badge if theme is invalid", async () => {
    const req = createRequest(
      "http://localhost/api/code-stats?user=testuser&theme=blue",
    );
    const res = await GET(req);
    const body = await expectErrorBadge(res, "Invalid parameter: theme");
    expect(body).toContain('fill="#0d1117"');
    expect(getCodeStatsSVG).not.toHaveBeenCalled();
  });
});
