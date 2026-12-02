import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { computeGitWrapAnalytics } from "../analytics.ts";
import { parseGitHubInput, type GitHubGraphQLUser } from "../github.ts";

describe("parseGitHubInput", () => {
  it("extracts username from full URLs, @handles, and plain strings", () => {
    assert.equal(parseGitHubInput("https://github.com/torvalds"), "torvalds");
    assert.equal(parseGitHubInput("http://www.github.com/torvalds/linux"), "torvalds");
    assert.equal(parseGitHubInput("github.com/shadcn/"), "shadcn");
    assert.equal(parseGitHubInput("@leerob"), "leerob");
    assert.equal(parseGitHubInput("  octocat  "), "octocat");
  });

  it("rejects reserved paths and invalid usernames", () => {
    assert.equal(parseGitHubInput(""), null);
    assert.equal(parseGitHubInput("https://github.com/explore"), null);
    assert.equal(parseGitHubInput("-invalid-start"), null);
    assert.equal(parseGitHubInput("invalid--double") !== null, true); // GitHub allows single hyphens, regex checks ends
    assert.equal(parseGitHubInput("has spaces"), null);
  });
});

function makeMockUser(overrides?: Partial<GitHubGraphQLUser>): GitHubGraphQLUser {
  return {
    login: "devuser",
    name: "Dev User",
    avatarUrl: "https://avatars.githubusercontent.com/u/1?v=4",
    bio: "Building cool things",
    createdAt: "2020-01-01T00:00:00Z",
    followers: { totalCount: 100 },
    following: { totalCount: 10 },
    contributionsCollection: {
      totalCommitContributions: 300,
      totalPullRequestContributions: 20,
      totalIssueContributions: 5,
      totalPullRequestReviewContributions: 10,
      restrictedContributionsCount: 0,
      contributionCalendar: {
        totalContributions: 335,
        weeks: [
          {
            contributionDays: [
              { date: "2026-01-04", contributionCount: 10, weekday: 0 }, // Sun
              { date: "2026-01-05", contributionCount: 2, weekday: 1 },  // Mon
              { date: "2026-01-06", contributionCount: 5, weekday: 2 },  // Tue
              { date: "2026-01-07", contributionCount: 0, weekday: 3 },  // Wed
              { date: "2026-01-08", contributionCount: 3, weekday: 4 },  // Thu
              { date: "2026-01-09", contributionCount: 0, weekday: 5 },  // Fri
              { date: "2026-01-10", contributionCount: 15, weekday: 6 }, // Sat
            ],
          },
        ],
      },
      commitContributionsByRepository: [
        {
          repository: {
            name: "gitwrap",
            url: "https://github.com/devuser/gitwrap",
            isPrivate: false,
            stargazerCount: 120,
            owner: { login: "devuser" },
            primaryLanguage: { name: "TypeScript", color: "#3178c6" },
          },
          contributions: { totalCount: 200 },
        },
      ],
    },
    repositories: {
      nodes: [
        {
          name: "gitwrap",
          pushedAt: "2026-06-01T00:00:00Z",
          stargazerCount: 120,
          languages: {
            edges: [
              { size: 8000, node: { name: "TypeScript", color: "#3178c6" } },
              { size: 2000, node: { name: "CSS", color: "#563d7c" } },
            ],
          },
        },
      ],
    },
    ...overrides,
  };
}

describe("computeGitWrapAnalytics", () => {
  it("computes streaks, busiest day, languages, and weekend architect archetype", () => {
    const data = computeGitWrapAnalytics(makeMockUser(), 2026);
    assert.equal(data.longestStreak.days, 3);
    assert.equal(data.longestStreak.startDate, "2026-01-04");
    assert.equal(data.longestStreak.endDate, "2026-01-06");
    assert.equal(data.busiestDay.date, "2026-01-10");
    assert.equal(data.busiestDay.count, 15);
    assert.equal(data.languages[0].name, "TypeScript");
    assert.equal(data.languages[0].percentage, 80);
    assert.equal(data.archetype.id, "weekend-architect");
    assert.equal(data.comments.hype.opener.startsWith("//"), true);
    assert.equal(data.comments.roast.opener.startsWith("//"), true);
  });

  it("handles ghost year (0 contributions) without dividing by zero", () => {
    const ghostUser = makeMockUser({
      contributionsCollection: {
        totalCommitContributions: 0,
        totalPullRequestContributions: 0,
        totalIssueContributions: 0,
        totalPullRequestReviewContributions: 0,
        restrictedContributionsCount: 0,
        contributionCalendar: {
          totalContributions: 0,
          weeks: [],
        },
        commitContributionsByRepository: [],
      },
      repositories: { nodes: [] },
    });
    const data = computeGitWrapAnalytics(ghostUser, 2026);
    assert.equal(data.isGhostYear, true);
    assert.equal(data.archetype.id, "stealth-ghost");
    assert.equal(data.languages.length, 0);
  });
});
