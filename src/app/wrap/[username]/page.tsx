import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingTerminal } from "@/components/LoadingTerminal";
import { StoryPlayer } from "@/components/StoryPlayer";
import { WrapErrorState } from "@/components/WrapErrorState";
import { getCachedGitWrap } from "@/lib/cache";
import { GitHubApiError, parseGitHubInput, YearSchema } from "@/lib/github";

interface PageProps {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ year?: string }>;
}

export async function generateMetadata({
  params,
  searchParams,
}: PageProps): Promise<Metadata> {
  const { username: rawUsername } = await params;
  const { year: rawYear } = await searchParams;
  const username = parseGitHubInput(decodeURIComponent(rawUsername)) || rawUsername;
  const year = YearSchema.parse(rawYear ?? "2026");

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL || "https://usegitwrap.vercel.app";
  const ogImageUrl = `${baseUrl}/api/og/${encodeURIComponent(username)}?year=${year}`;

  return {
    title: `@${username}'s ${year} Gitwrap — Year in Code`,
    description: `Explore @${username}'s ${year} GitHub commits, streaks, language DNA, and developer archetype on Gitwrap.`,
    openGraph: {
      title: `@${username}'s ${year} Gitwrap`,
      description: `See @${username}'s ${year} GitHub Year in Code.`,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `@${username}'s ${year} Gitwrap`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `@${username}'s ${year} Gitwrap`,
      description: `See @${username}'s ${year} GitHub Year in Code.`,
      images: [ogImageUrl],
    },
  };
}

async function WrapContent({ params, searchParams }: PageProps) {
  const { username: rawUsername } = await params;
  const { year: rawYear } = await searchParams;

  const username = parseGitHubInput(decodeURIComponent(rawUsername));
  const year = YearSchema.parse(rawYear ?? "2026");

  if (!username) {
    return (
      <WrapErrorState
        title="Invalid GitHub Username"
        message={`"${decodeURIComponent(rawUsername)}" does not look like a valid GitHub handle.`}
        code="BAD_REQUEST"
      />
    );
  }

  try {
    const data = await getCachedGitWrap(username, year);
    return <StoryPlayer data={data} />;
  } catch (err) {
    if (err instanceof GitHubApiError) {
      const title =
        err.code === "NOT_FOUND"
          ? `User @${username} Not Found`
          : err.code === "RATE_LIMIT"
            ? "GitHub Rate Limit Reached"
            : err.code === "UNAUTHORIZED"
              ? "GitHub Token Not Configured"
              : "Could Not Load Gitwrap";

      return (
        <WrapErrorState
          title={title}
          message={err.message}
          code={err.code}
          resetAt={err.resetAt}
        />
      );
    }

    return (
      <WrapErrorState
        title="Something Went Wrong"
        message="We ran into an unexpected error while fetching your GitHub data. Please try again."
      />
    );
  }
}

export default function WrapPage({ params, searchParams }: PageProps) {
  return (
    <Suspense fallback={<LoadingTerminal username="github" year={2026} />}>
      <WrapContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
