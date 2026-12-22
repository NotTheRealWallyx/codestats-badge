import { NextResponse } from "next/server";
import { getDailyExperience } from "@/app/lib/codeStatsService";
import { fetchErrorMessage, svgErrorResponse } from "@/app/lib/responses";
import { generateActivitySVG } from "@/app/lib/svg";
import { validateRequest } from "@/app/lib/utils";

export async function GET(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const borderless = searchParams.get("borderless") === "true";

  const validation = validateRequest({
    username: searchParams.get("user"),
    theme: searchParams.get("theme"),
  });
  if (!validation.valid) {
    return svgErrorResponse(validation);
  }

  try {
    const dailyExperience = await getDailyExperience(validation.username);
    const svg = generateActivitySVG(
      dailyExperience,
      validation.theme,
      new Date(),
      borderless,
    );

    return new NextResponse(svg, {
      status: 200,
      headers: {
        "Content-Type": "image/svg+xml",
        "Content-Disposition": "inline; filename=activity.svg",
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
