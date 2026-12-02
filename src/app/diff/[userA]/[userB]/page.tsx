import type { Metadata } from "next";
import { Suspense } from "react";
import { DiffComparisonView } from "@/components/DiffComparisonView";
import { DiffEdgeState } from "@/components/DiffEdgeState";
import { LoadingTerminal } from "@/components/LoadingTerminal";
import { getCachedGitWrap } from "@/lib/cache";
import { GitHubApiError, parseGitHubInput, YearSchema } from "@/lib/github";

interface PageProps {
  params: Promise<{ userA: string; userB: string }>;
  searchParams: Promise<{ year?: string }>;
}

export async function generateMetadata({
  params,
  searchParams,
}: PageProps): Promise<Metadata> {
  const { userA: rawA, userB: rawB } = await params;
  const { year: rawYear } = await searchParams;
  const userA = parseGitHubInput(decodeURIComponent(rawA)) || rawA;
  const userB = parseGitHubInput(decodeURIComponent(rawB)) || rawB;
  const year = YearSchema.parse(rawYear ?? "2026");

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL || "https://usegitwrap.vercel.app";
  const canonicalUrl = `${baseUrl}/diff/${encodeURIComponent(userA)}/${encodeURIComponent(userB)}?year=${year}`;

  return {
    title: `git diff @${userA}..@${userB} (${year}) — Gitwrap`,
    description: `Side-by-side ${year} GitHub developer diff between @${userA} and @${userB} on Gitwrap.`,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `git diff @${userA}..@${userB} (${year}) — Gitwrap`,
      description: `Side-by-side ${year} GitHub developer diff between @${userA} and @${userB}.`,
      url: canonicalUrl,
      type: "website",
    },
  };
}

async function DiffContent({ params, searchParams }: PageProps) {
  const { userA: rawA, userB: rawB } = await params;
  const { year: rawYear } = await searchParams;

  const decodedA = decodeURIComponent(rawA);
  const decodedB = decodeURIComponent(rawB);
  const userA = parseGitHubInput(decodedA);
  const userB = parseGitHubInput(decodedB);
  const year = YearSchema.parse(rawYear ?? "2026");

  if (!userA || !userB) {
    return (
      <DiffEdgeState
        kind="not-found"
        userA={userA || decodedA}
        userB={userB || decodedB}
        year={year}
        failedHandle={!userA ? decodedA : decodedB}
        message="One of the provided GitHub usernames is invalid."
      />
    );
  }

  if (userA.toLowerCase() === userB.toLowerCase()) {
    return (
      <DiffEdgeState
        kind="same-user"
        userA={userA}
        userB={userB}
        year={year}
      />
    );
  }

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

    return <DiffComparisonView userA={dataA} userB={dataB} />;
  } catch (err) {
    if (err instanceof GitHubApiError) {
      const failedHandle =
        "failedHandle" in err ? (err.failedHandle as string) : undefined;
      return (
        <DiffEdgeState
          kind={err.code === "NOT_FOUND" ? "not-found" : "error"}
          userA={userA}
          userB={userB}
          year={year}
          failedHandle={failedHandle}
          message={err.message}
        />
      );
    }

    return (
      <DiffEdgeState
        kind="error"
        userA={userA}
        userB={userB}
        year={year}
        message="An unexpected error occurred while loading the diff."
      />
    );
  }
}

export default function DiffPage({ params, searchParams }: PageProps) {
  return (
    <Suspense fallback={<LoadingTerminal username="git-diff" year={2026} />}>
      <DiffContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
