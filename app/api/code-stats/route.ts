import { NextResponse } from "next/server";
import { getCodeStatsSVG } from "@/app/lib/codeStatsService";
import { fetchErrorMessage, svgErrorResponse } from "@/app/lib/responses";
import { validateRequest } from "@/app/lib/utils";

export async function GET(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const validation = validateRequest({
    username: searchParams.get("user"),
    theme: searchParams.get("theme"),
  });
  if (!validation.valid) {
    return svgErrorResponse(validation);
  }

  try {
    const svg = await getCodeStatsSVG(validation.username, {
      limit: searchParams.get("limit"),
      showProgressBar: searchParams.get("showProgressBar") !== "false",
      theme: validation.theme,
      showLangXP: searchParams.get("showLangXP") === "true",
      compact: searchParams.get("compact") === "true",
      borderless: searchParams.get("borderless") === "true",
    });
    return new NextResponse(svg, {
      status: 200,
      headers: {
        "Content-Type": "image/svg+xml",
        "Content-Disposition": 'inline; filename="badge.svg"',
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "s-maxage=3600",
      },
    });
  } catch (error) {
    return svgErrorResponse({
      message: fetchErrorMessage(error),
      theme: validation.theme,
    });
  }
}
