import { NextResponse } from "next/server";
import { UserNotFoundError } from "./codeStatsService";
import { generateErrorSVG } from "./svg";
import type { Theme } from "./types";

type SvgErrorResponseParams = {
  message: string;
  theme: Theme;
};

// Errors are served with status 200 because GitHub's image proxy (Camo)
// refuses to render images from non-2xx responses, which would leave a
// broken image in READMEs instead of the error badge.
export function svgErrorResponse({
  message,
  theme,
}: SvgErrorResponseParams): NextResponse {
  return new NextResponse(generateErrorSVG(message, theme), {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "s-maxage=60",
      "X-Error": message,
    },
  });
}

export function fetchErrorMessage(error: unknown): string {
  return error instanceof UserNotFoundError
    ? "User not found"
    : "Code::Stats unavailable";
}
