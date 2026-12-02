import { NextRequest, NextResponse } from "next/server";
import { getCachedGitWrap } from "@/lib/cache";
import { GitHubApiError, parseGitHubInput, YearSchema } from "@/lib/github";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ username: string }> }
) {
  const { username: rawUsername } = await context.params;
  const username = parseGitHubInput(decodeURIComponent(rawUsername));

  if (!username) {
    return NextResponse.json(
      {
        error: "Invalid GitHub username.",
        code: "BAD_REQUEST",
      },
      { status: 400 }
    );
  }

  const yearParam = request.nextUrl.searchParams.get("year") ?? "2026";
  const year = YearSchema.parse(yearParam);

  try {
    const data = await getCachedGitWrap(username, year);
    return NextResponse.json(data, {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=21600",
      },
    });
  } catch (err) {
    if (err instanceof GitHubApiError) {
      return NextResponse.json(
        {
          error: err.message,
          code: err.code,
          resetAt: err.resetAt,
        },
        { status: err.status }
      );
    }

    return NextResponse.json(
      {
        error: "An unexpected error occurred while building your Gitwrap.",
        code: "INTERNAL_ERROR",
      },
      { status: 500 }
    );
  }
}
