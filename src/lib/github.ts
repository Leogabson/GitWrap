import { z } from "zod";
import type { SupportedYear } from "./types";

const GITHUB_USERNAME_REGEX = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;

export const SUPPORTED_YEARS: readonly SupportedYear[] = [2026, 2025] as const;

export const YearSchema = z
  .union([z.literal(2025), z.literal(2026), z.string()])
  .transform((val): SupportedYear => {
    const num = typeof val === "number" ? val : Number.parseInt(val, 10);
    return num === 2025 ? 2025 : 2026;
  });

/**
 * Extracts and validates a GitHub username from a URL, @handle, or raw username.
 * Returns null if the input cannot be parsed into a valid GitHub username.
 */
export function parseGitHubInput(rawInput: string): string | null {
  if (!rawInput || typeof rawInput !== "string") return null;

  let cleaned = rawInput.trim();
  if (!cleaned) return null;

  // Strip leading @
  if (cleaned.startsWith("@")) {
    cleaned = cleaned.slice(1).trim();
  }

  // Handle URLs with or without protocol (e.g., https://github.com/torvalds/linux, github.com/torvalds/)
  if (/^(https?:\/\/)?(www\.)?github\.com\//i.test(cleaned)) {
    const withoutProtocol = cleaned
      .replace(/^https?:\/\//i, "")
      .replace(/^www\./i, "")
      .replace(/^github\.com\//i, "");

    const firstSegment = withoutProtocol.split(/[/?#]/)[0]?.trim() ?? "";
    cleaned = firstSegment;
  } else {
    // Strip trailing slashes if someone pasted "torvalds/"
    cleaned = cleaned.replace(/\/+$/, "");
  }

  // Reject reserved GitHub top-level paths
  const reserved = new Set([
    "features",
    "explore",
    "topics",
    "trending",
    "collections",
    "events",
    "sponsors",
    "settings",
    "notifications",
    "login",
    "signup",
    "pricing",
    "orgs",
    "organizations",
    "marketplace",
    "pulls",
    "issues",
  ]);
  if (reserved.has(cleaned.toLowerCase())) return null;

  if (!GITHUB_USERNAME_REGEX.test(cleaned)) {
    return null;
  }

  return cleaned;
}

// Zod schema to sanitize GitHub GraphQL response
const ContributionDaySchema = z.object({
  date: z.string(),
  contributionCount: z.number().int().nonnegative(),
  weekday: z.number().int().min(0).max(6),
});

const ContributionWeekSchema = z.object({
  contributionDays: z.array(ContributionDaySchema),
});

const LanguageEdgeSchema = z.object({
  size: z.number().nonnegative(),
  node: z.object({
    name: z.string(),
    color: z.string().nullable().optional(),
  }),
});

const RepoContributionSchema = z.object({
  repository: z.object({
    name: z.string(),
    url: z.string(),
    isPrivate: z.boolean(),
    stargazerCount: z.number().int().nonnegative(),
    owner: z.object({
      login: z.string(),
    }),
    primaryLanguage: z
      .object({
        name: z.string(),
        color: z.string().nullable().optional(),
      })
      .nullable()
      .optional(),
  }),
  contributions: z.object({
    totalCount: z.number().int().nonnegative(),
  }),
});

const OwnedRepoSchema = z.object({
  name: z.string(),
  pushedAt: z.string().nullable().optional(),
  stargazerCount: z.number().int().nonnegative(),
  languages: z
    .object({
      edges: z.array(LanguageEdgeSchema).nullable().optional(),
    })
    .nullable()
    .optional(),
});

export const GitHubGraphQLUserSchema = z.object({
  login: z.string(),
  name: z.string().nullable().optional(),
  avatarUrl: z.string(),
  bio: z.string().nullable().optional(),
  createdAt: z.string(),
  followers: z.object({ totalCount: z.number().int().nonnegative() }),
  following: z.object({ totalCount: z.number().int().nonnegative() }),
  contributionsCollection: z.object({
    totalCommitContributions: z.number().int().nonnegative(),
    totalPullRequestContributions: z.number().int().nonnegative(),
    totalIssueContributions: z.number().int().nonnegative(),
    totalPullRequestReviewContributions: z.number().int().nonnegative(),
    restrictedContributionsCount: z.number().int().nonnegative(),
    contributionCalendar: z.object({
      totalContributions: z.number().int().nonnegative(),
      weeks: z.array(ContributionWeekSchema),
    }),
    commitContributionsByRepository: z.array(RepoContributionSchema),
  }),
  repositories: z.object({
    nodes: z.array(OwnedRepoSchema),
  }),
});

export type GitHubGraphQLUser = z.infer<typeof GitHubGraphQLUserSchema>;

export class GitHubApiError extends Error {
  status: number;
  code: "NOT_FOUND" | "RATE_LIMIT" | "UNAUTHORIZED" | "BAD_REQUEST" | "UPSTREAM";
  resetAt?: string;

  constructor(
    message: string,
    status: number,
    code: GitHubApiError["code"],
    resetAt?: string
  ) {
    super(message);
    this.name = "GitHubApiError";
    this.status = status;
    this.code = code;
    this.resetAt = resetAt;
  }
}

const GITHUB_WRAP_QUERY = `
  query GitWrapUser($username: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $username) {
      login
      name
      avatarUrl
      bio
      createdAt
      followers {
        totalCount
      }
      following {
        totalCount
      }
      contributionsCollection(from: $from, to: $to) {
        totalCommitContributions
        totalPullRequestContributions
        totalIssueContributions
        totalPullRequestReviewContributions
        restrictedContributionsCount
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
              weekday
            }
          }
        }
        commitContributionsByRepository(maxRepositories: 10) {
          repository {
            name
            url
            isPrivate
            stargazerCount
            owner {
              login
            }
            primaryLanguage {
              name
              color
            }
          }
          contributions {
            totalCount
          }
        }
      }
      repositories(
        first: 20
        orderBy: { field: PUSHED_AT, direction: DESC }
        ownerAffiliations: OWNER
        isFork: false
        privacy: PUBLIC
      ) {
        nodes {
          name
          pushedAt
          stargazerCount
          languages(first: 8, orderBy: { field: SIZE, direction: DESC }) {
            edges {
              size
              node {
                name
                color
              }
            }
          }
        }
      }
    }
  }
`;

export async function fetchGitHubWrapRaw(
  username: string,
  year: SupportedYear
): Promise<GitHubGraphQLUser> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    throw new GitHubApiError(
      "Server is missing GITHUB_TOKEN configuration.",
      500,
      "UNAUTHORIZED"
    );
  }

  const from = `${year}-01-01T00:00:00Z`;
  const to = `${year}-12-31T23:59:59Z`;

  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "Gitwrap-App/1.0",
    },
    body: JSON.stringify({
      query: GITHUB_WRAP_QUERY,
      variables: { username, from, to },
    }),
    cache: "no-store",
  });

  if (response.status === 401) {
    throw new GitHubApiError(
      "GitHub API token is invalid or expired.",
      401,
      "UNAUTHORIZED"
    );
  }

  if (response.status === 403 || response.status === 429) {
    const resetHeader = response.headers.get("x-ratelimit-reset");
    const resetAt = resetHeader
      ? new Date(Number.parseInt(resetHeader, 10) * 1000).toISOString()
      : undefined;
    throw new GitHubApiError(
      "GitHub API rate limit reached. Please try again shortly.",
      429,
      "RATE_LIMIT",
      resetAt
    );
  }

  if (!response.ok) {
    throw new GitHubApiError(
      `GitHub API responded with status ${response.status}.`,
      502,
      "UPSTREAM"
    );
  }

  const json = (await response.json()) as {
    data?: { user?: unknown };
    errors?: Array<{ type?: string; message?: string }>;
  };

  if (json.errors?.length) {
    const notFound = json.errors.some((e) => e.type === "NOT_FOUND");
    if (notFound) {
      throw new GitHubApiError(
        `GitHub user "${username}" was not found.`,
        404,
        "NOT_FOUND"
      );
    }
    const rateLimited = json.errors.some((e) => e.type === "RATE_LIMITED");
    if (rateLimited) {
      throw new GitHubApiError(
        "GitHub GraphQL rate limit exceeded.",
        429,
        "RATE_LIMIT"
      );
    }
    throw new GitHubApiError(
      json.errors[0]?.message || "GitHub GraphQL query failed.",
      502,
      "UPSTREAM"
    );
  }

  if (!json.data?.user) {
    throw new GitHubApiError(
      `GitHub user "${username}" was not found.`,
      404,
      "NOT_FOUND"
    );
  }

  const parsed = GitHubGraphQLUserSchema.safeParse(json.data.user);
  if (!parsed.success) {
    throw new GitHubApiError(
      "Received unexpected data shape from GitHub.",
      502,
      "UPSTREAM"
    );
  }

  return parsed.data;
}
