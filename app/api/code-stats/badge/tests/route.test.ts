import { describe, expect, it } from "vitest";
import { GET as codeStatsGET } from "../../route";
import { GET } from "../route";

describe("GET /api/code-stats/badge", () => {
  it("is an alias of /api/code-stats", () => {
    expect(GET).toBe(codeStatsGET);
  });
});
