import { NextRequest, NextResponse } from "next/server";
import { getCachedGitWrap } from "@/lib/cache";
import { GitHubApiError, parseGitHubInput, YearSchema } from "@/lib/github";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ userA: string; userB: string }> }
) {
  const { userA: rawA, userB: rawB } = await context.params;
  const userA = parseGitHubInput(decodeURIComponent(rawA));
  const userB = parseGitHubInput(decodeURIComponent(rawB));

  if (!userA || !userB) {
    return NextResponse.json(
      {
        error: !userA
          ? `Invalid base username "${decodeURIComponent(rawA)}".`
          : `Invalid head username "${decodeURIComponent(rawB)}".`,
        code: "BAD_REQUEST",
        failedHandle: !userA ? rawA : rawB,
      },
      { status: 400 }
    );
  }

  const yearParam = request.nextUrl.searchParams.get("year") ?? "2026";
  const year = YearSchema.parse(yearParam);

  try {
    const [dataA, dataB] = await Promise.all([
      getCachedGitWrap(userA, year).catch((err) => {
        if (err instanceof GitHubApiError) {
          throw Object.assign(err, { failedHandle: userA });
        }
        throw err;
      }),
      getCachedGitWrap(userB, year).catch((err) => {
        if (err instanceof GitHubApiError) {
          throw Object.assign(err, { failedHandle: userB });
        }
        throw err;
      }),
    ]);

    return NextResponse.json(
      { userA: dataA, userB: dataB, year },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=21600",
        },
      }
    );
  } catch (err) {
    if (err instanceof GitHubApiError) {
      const failedHandle =
        "failedHandle" in err ? (err.failedHandle as string) : undefined;
      return NextResponse.json(
        {
          error: err.message,
          code: err.code,
          resetAt: err.resetAt,
          failedHandle,
        },
        { status: err.status }
      );
    }

    return NextResponse.json(
      {
        error: "An unexpected error occurred while running git diff.",
        code: "INTERNAL_ERROR",
      },
      { status: 500 }
    );
  }
}
