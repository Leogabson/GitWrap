import type { GitHubGraphQLUser } from "./github";
import type {
  ContributionDay,
  DeveloperArchetype,
  GitWrapData,
  LanguageStat,
  MonthStat,
  RepoStat,
  SlideCommentSet,
  StreakInfo,
  SupportedYear,
  TierBadge,
  WeekdayStat,
} from "./types";

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

// Ordered Monday -> Sunday
const WEEKDAY_ORDER: Array<{ weekday: number; day: string; short: string }> = [
  { weekday: 1, day: "Mon", short: "M" },
  { weekday: 2, day: "Tue", short: "T" },
  { weekday: 3, day: "Wed", short: "W" },
  { weekday: 4, day: "Thu", short: "T" },
  { weekday: 5, day: "Fri", short: "F" },
  { weekday: 6, day: "Sat", short: "S" },
  { weekday: 0, day: "Sun", short: "S" },
];

const FALLBACK_LANG_COLOR = "#10B981";

function computeStreaks(days: ContributionDay[]): {
  longest: StreakInfo;
  current: StreakInfo;
} {
  let longestDays = 0;
  let longestStart: string | null = null;
  let longestEnd: string | null = null;

  let runDays = 0;
  let runStart: string | null = null;

  for (const day of days) {
    if (day.contributionCount > 0) {
      if (runDays === 0) {
        runStart = day.date;
      }
      runDays += 1;
      if (runDays > longestDays) {
        longestDays = runDays;
        longestStart = runStart;
        longestEnd = day.date;
      }
    } else {
      runDays = 0;
      runStart = null;
    }
  }

  // Current streak: trailing non-zero run from the end of the active calendar
  let currentDays = 0;
  let currentStart: string | null = null;
  let currentEnd: string | null = null;

  for (let i = days.length - 1; i >= 0; i--) {
    const day = days[i];
    if (day.contributionCount > 0) {
      if (currentDays === 0) currentEnd = day.date;
      currentStart = day.date;
      currentDays += 1;
    } else if (currentDays > 0) {
      break;
    }
  }

  return {
    longest: { days: longestDays, startDate: longestStart, endDate: longestEnd },
    current: { days: currentDays, startDate: currentStart, endDate: currentEnd },
  };
}

function computeLanguages(
  raw: GitHubGraphQLUser,
  year: SupportedYear
): { languages: LanguageStat[]; oneLiner: string } {
  const yearPrefix = `${year}-`;
  const reposInYear = raw.repositories.nodes.filter((r) =>
    r.pushedAt?.startsWith(yearPrefix)
  );
  const sourceRepos =
    reposInYear.length > 0 ? reposInYear : raw.repositories.nodes;

  const byteMap = new Map<string, { bytes: number; color: string }>();

  for (const repo of sourceRepos) {
    const edges = repo.languages?.edges ?? [];
    for (const edge of edges) {
      const name = edge.node.name;
      const color = edge.node.color || FALLBACK_LANG_COLOR;
      const prev = byteMap.get(name);
      if (prev) {
        prev.bytes += edge.size;
      } else {
        byteMap.set(name, { bytes: edge.size, color });
      }
    }
  }

  const totalBytes = Array.from(byteMap.values()).reduce(
    (sum, item) => sum + item.bytes,
    0
  );

  if (totalBytes === 0) {
    return {
      languages: [],
      oneLiner: "A mysterious year with no public language footprint.",
    };
  }

  const sorted = Array.from(byteMap.entries())
    .sort((a, b) => b[1].bytes - a[1].bytes)
    .slice(0, 5);

  const languages: LanguageStat[] = sorted.map(([name, info]) => ({
    name,
    color: info.color,
    bytes: info.bytes,
    percentage: Math.max(1, Math.round((info.bytes / totalBytes) * 100)),
  }));

  const top = languages[0]?.name ?? "Code";
  const second = languages[1]?.name;

  const oneLiners: Record<string, string> = {
    TypeScript: "TypeScript was basically your love language this year.",
    JavaScript: "JavaScript powered your late-night shipping sprees.",
    Python: "Python ran through your veins — clean, fast, unstoppable.",
    Rust: "Zero-cost abstractions and borrow-checker battles won.",
    Go: "Goroutines and crisp binaries all year long.",
    Java: "Enterprise-grade discipline with relentless output.",
    "C++": "Close to the metal, maximum performance.",
    C: "Pure systems craftsmanship, no training wheels.",
    Swift: "Silky-smooth native experiences from start to finish.",
    Kotlin: "Concise, expressive, and built for scale.",
  };

  const oneLiner =
    oneLiners[top] ||
    (second
      ? `${top} led the charge, with ${second} riding shotgun.`
      : `${top} was your undisputed weapon of choice.`);

  return { languages, oneLiner };
}

function computeTier(totalContributions: number): TierBadge {
  if (totalContributions === 0) {
    return {
      label: "Stealth Mode",
      percentileText: "Ghost Year",
      color: "#71717A",
    };
  }
  if (totalContributions >= 3000) {
    return {
      label: "GitHub Legend",
      percentileText: "Top 0.5% of Builders",
      color: "#10B981",
    };
  }
  if (totalContributions >= 1500) {
    return {
      label: "Relentless Shipper",
      percentileText: "Top 2% of Builders",
      color: "#06B6D4",
    };
  }
  if (totalContributions >= 750) {
    return {
      label: "Top Builder",
      percentileText: "Top 8% of Builders",
      color: "#8B5CF6",
    };
  }
  if (totalContributions >= 300) {
    return {
      label: "Steady Crafter",
      percentileText: "Top 25% of Builders",
      color: "#10B981",
    };
  }
  return {
    label: "Rising Maker",
    percentileText: "Active Contributor",
    color: "#06B6D4",
  };
}

function computeArchetype(params: {
  totalContributions: number;
  weekendPercentage: number;
  commits: number;
  pullRequests: number;
  issues: number;
  reviews: number;
  longestStreakDays: number;
  languageCount: number;
  topLanguagePct: number;
  totalStarsAcrossTopRepos: number;
  hasExternalStarredRepo: boolean;
}): DeveloperArchetype {
  const {
    totalContributions,
    weekendPercentage,
    commits,
    pullRequests,
    issues,
    reviews,
    longestStreakDays,
    languageCount,
    topLanguagePct,
    totalStarsAcrossTopRepos,
    hasExternalStarredRepo,
  } = params;

  if (totalContributions === 0) {
    return {
      id: "stealth-ghost",
      title: "The Stealth Ghost",
      tagline: "Zero public footprints. Pure mystery.",
      description:
        "No public contributions logged this year—either building in top-secret private repos or taking a well-earned offline sabbatical.",
      accentColor: "#71717A",
      badgeLabel: "GHOST MODE",
    };
  }

  if (weekendPercentage > 35) {
    return {
      id: "weekend-architect",
      title: "The Weekend Architect",
      tagline: "When everyone else logs off, you ship.",
      description: `${weekendPercentage}% of your contributions landed on Saturdays and Sundays. Side-project energy runs deep.`,
      accentColor: "#8B5CF6",
      badgeLabel: "WEEKEND WARRIOR",
    };
  }

  if (
    reviews >= 40 ||
    (reviews >= 15 && reviews / Math.max(1, commits) >= 0.25)
  ) {
    return {
      id: "code-guardian",
      title: "The Code Guardian",
      tagline: "Nothing ships to main without your eyes on it.",
      description: `With ${reviews} pull request reviews, you kept codebases clean, bugs out, and teammates unblocked.`,
      accentColor: "#06B6D4",
      badgeLabel: "QUALITY GATE",
    };
  }

  if (
    pullRequests >= 30 &&
    pullRequests / Math.max(1, commits) >= 0.15
  ) {
    return {
      id: "pr-machine",
      title: "The PR Machine",
      tagline: "Branch, build, open PR, merge, repeat.",
      description: `You opened ${pullRequests} pull requests this year—turning ideas into reviewed, shippable increments at high velocity.`,
      accentColor: "#10B981",
      badgeLabel: "HIGH VELOCITY",
    };
  }

  if (longestStreakDays >= 30) {
    return {
      id: "streak-monster",
      title: "The Streak Monster",
      tagline: "Rest days? Never heard of them.",
      description: `You locked in a ${longestStreakDays}-day unbroken coding streak. Consistency is your unfair advantage.`,
      accentColor: "#10B981",
      badgeLabel: `${longestStreakDays}D STREAK`,
    };
  }

  if (totalStarsAcrossTopRepos >= 500 || hasExternalStarredRepo) {
    return {
      id: "open-source-catalyst",
      title: "The Open Source Catalyst",
      tagline: "Building in public, multiplying impact.",
      description:
        "Your commits landed in high-impact repositories that developers around the world rely on and star.",
      accentColor: "#06B6D4",
      badgeLabel: "OSS IMPACT",
    };
  }

  if (languageCount >= 5 && topLanguagePct < 55) {
    return {
      id: "polyglot-builder",
      title: "The Polyglot Builder",
      tagline: "Fluent across stacks, afraid of no syntax.",
      description: `You shipped across ${languageCount} distinct languages this year, picking the sharpest tool for every problem.`,
      accentColor: "#8B5CF6",
      badgeLabel: "MULTI-STACK",
    };
  }

  if (commits >= 200 && issues <= 10) {
    return {
      id: "silent-shipper",
      title: "The Silent Shipper",
      tagline: "Less chatter, more commits.",
      description: `${commits} commits with minimal issue noise—you let the git log do all the talking.`,
      accentColor: "#10B981",
      badgeLabel: "DEEP WORK",
    };
  }

  return {
    id: "relentless-grinder",
    title: "The Relentless Builder",
    tagline: "Steady, focused, and always shipping.",
    description:
      "You showed up week after week, turning caffeine and curiosity into working software.",
    accentColor: "#06B6D4",
    badgeLabel: "CONSISTENT",
  };
}

function computeComments(params: {
  login: string;
  year: SupportedYear;
  totalContributions: number;
  activeDays: number;
  activeDaysPercentage: number;
  longestStreakDays: number;
  busiestDayCount: number;
  weekendPercentage: number;
  topLang: string | null;
  topLangPct: number;
  topRepo: RepoStat | undefined;
  commits: number;
  pullRequests: number;
  issues: number;
  reviews: number;
  archetypeId: DeveloperArchetype["id"];
}): { hype: SlideCommentSet; roast: SlideCommentSet } {
  const {
    login,
    year,
    totalContributions,
    activeDays,
    activeDaysPercentage,
    longestStreakDays,
    busiestDayCount,
    weekendPercentage,
    topLang,
    topLangPct,
    topRepo,
    commits,
    pullRequests,
    issues,
    reviews,
    archetypeId,
  } = params;

  if (totalContributions === 0) {
    return {
      hype: {
        opener: `// @${login} operated in stealth mode all ${year}.`,
        streaks: "// Plotting the next big architectural leap.",
        heatmap: "// A blank canvas waiting for next year's git push.",
        languages: "// Polyglot energy in private repos.",
        repos: "// Building in silence before the public launch.",
        persona: "// Stealth Ghost: 100% signal, 0% public noise.",
        summary: `// ${year} was the calm before the ship storm.`,
      },
      roast: {
        opener: `// 0 public contributions. Did you forget your GitHub password?`,
        streaks: "// Longest streak: 0 days. At least your keyboard is clean.",
        heatmap: "// This heatmap looks like an untouched snowfield.",
        languages: "// Top language: Markdown (reading other people's READMEs).",
        repos: "// Zero public commits. 'Private repo' is doing heavy lifting here.",
        persona: "// Ghost Mode: GitHub's most expensive lurker account.",
        summary: "// Technically, you didn't break production this year.",
      },
    };
  }

  const langRoastMap: Record<string, string> = {
    TypeScript: `// ${topLangPct}% TypeScript: you spent half of ${year} fighting tsconfig & 'any'.`,
    JavaScript: `// ${topLangPct}% JavaScript: types are optional, runtime surprises are guaranteed.`,
    Python: `// ${topLangPct}% Python: pip install everything and pray the venv survives.`,
    Rust: `// ${topLangPct}% Rust: 400 lines of lifetime annotations to print "hello world".`,
    Go: `// ${topLangPct}% Go: if err != nil { return err } x 10,000.`,
    CSS: `// ${topLangPct}% CSS: still centering divs in ${year}.`,
    Java: `// ${topLangPct}% Java: AbstractSingletonProxyFactoryBean enters the chat.`,
    C: `// ${topLangPct}% C: living dangerously close to segfaults.`,
    "C++": `// ${topLangPct}% C++: compiler errors longer than your actual codebase.`,
  };

  const repoHype = topRepo
    ? `// ${topRepo.fullName} led the charge with ${topRepo.commits} commits.`
    : `// Every commit pushed moved the needle forward.`;

  const repoRoast = topRepo
    ? topRepo.stars < 10 && topRepo.commits >= 50
      ? `// ${topRepo.commits} commits on ${topRepo.name} for ${topRepo.stars} stars. Pure passion project.`
      : `// ${topRepo.name}: ${topRepo.commits} commits and ${topRepo.stars} stars. Still waiting on that HN frontpage.`
    : `// Zero public top repos. What are you hiding?`;

  const roastPersonaMap: Record<DeveloperArchetype["id"], string> = {
    "weekend-architect": `// ${weekendPercentage}% weekend commits. Please discover sunlight.`,
    "pr-machine": `// ${pullRequests} PRs opened. Your reviewers are tired.`,
    "code-guardian": `// ${reviews} reviews. Mostly just commenting "nit: rename variable"?`,
    "polyglot-builder": `// Too many languages, zero commitment issues resolved.`,
    "streak-monster": `// ${longestStreakDays}-day streak. Blink twice if the CI/CD pipeline is holding you hostage.`,
    "silent-shipper": `// ${commits} commits, ${issues} issues. "Works on my machine" energy.`,
    "open-source-catalyst": `// Carrying open source on your back while maintainers take the credit.`,
    "relentless-grinder": `// Steady commits, steady caffeine, questionable sleep schedule.`,
    "stealth-ghost": `// Ghost Mode: zero public trace.`,
  };

  return {
    hype: {
      opener: `// ${totalContributions} contributions — pure engineering momentum.`,
      streaks: `// ${longestStreakDays} days straight without missing a beat.`,
      heatmap: `// ${activeDays} active days (${activeDaysPercentage}% of ${year}) locked in.`,
      languages: topLang
        ? `// ${topLang} (${topLangPct}%) was your sharpest weapon this year.`
        : `// Multi-stack versatility across your codebase.`,
      repos: repoHype,
      persona: `// Built different: ${archetypeId.replace(/-/g, " ")}.`,
      summary: `// ${year} shipped. Ready for the next major release.`,
    },
    roast: {
      opener: `// ${totalContributions} contributions. Half of them were probably "fix typo".`,
      streaks:
        busiestDayCount >= 25
          ? `// ${busiestDayCount} commits in one day? Someone panicked before a deadline.`
          : `// ${longestStreakDays}-day streak. Touching grass was clearly not on the roadmap.`,
      heatmap:
        weekendPercentage > 30
          ? `// ${weekendPercentage}% weekend activity. Work-life balance left the chat.`
          : `// Notice how the green squares magically disappear on Fridays.`,
      languages:
        (topLang && langRoastMap[topLang]) ||
        `// ${topLang ?? "Code"} at ${topLangPct}% — bold choice.`,
      repos: repoRoast,
      persona: roastPersonaMap[archetypeId],
      summary: `// git commit -m "survive ${year}" && git push --force`,
    },
  };
}

export function computeGitWrapAnalytics(
  raw: GitHubGraphQLUser,
  year: SupportedYear
): GitWrapData {
  const cc = raw.contributionsCollection;
  const yearPrefix = `${year}-`;

  const allWeeks = cc.contributionCalendar.weeks;
  const daysInYear: ContributionDay[] = [];
  for (const week of allWeeks) {
    for (const day of week.contributionDays) {
      if (day.date.startsWith(yearPrefix)) {
        daysInYear.push(day);
      }
    }
  }

  const totalDaysInYear =
    daysInYear.length > 0
      ? daysInYear.length
      : year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
        ? 366
        : 365;

  const activeDays = daysInYear.filter((d) => d.contributionCount > 0).length;
  const activeDaysPercentage =
    totalDaysInYear > 0 ? Math.round((activeDays / totalDaysInYear) * 100) : 0;

  const { longest: longestStreak, current: currentStreak } =
    computeStreaks(daysInYear);

  let busiestDay: { date: string | null; count: number } = {
    date: null,
    count: 0,
  };
  for (const day of daysInYear) {
    if (day.contributionCount > busiestDay.count) {
      busiestDay = { date: day.date, count: day.contributionCount };
    }
  }

  // Monthly aggregation
  const monthTotals = new Array<number>(12).fill(0);
  const weekdayTotals = new Array<number>(7).fill(0);
  let calendarSum = 0;

  for (const day of daysInYear) {
    const monthIdx = Number.parseInt(day.date.slice(5, 7), 10) - 1;
    if (monthIdx >= 0 && monthIdx < 12) {
      monthTotals[monthIdx] += day.contributionCount;
    }
    if (day.weekday >= 0 && day.weekday <= 6) {
      weekdayTotals[day.weekday] += day.contributionCount;
    }
    calendarSum += day.contributionCount;
  }

  const months: MonthStat[] = MONTH_NAMES.map((month, idx) => ({
    month,
    count: monthTotals[idx],
  }));

  const mostActiveMonth = months.reduce(
    (best, cur) => (cur.count > best.count ? cur : best),
    months[0]
  );

  const maxWeekdayCount = Math.max(1, ...weekdayTotals);
  const weekdays: WeekdayStat[] = WEEKDAY_ORDER.map(
    ({ weekday, day, short }) => ({
      day,
      short,
      count: weekdayTotals[weekday],
      percentage: Math.round((weekdayTotals[weekday] / maxWeekdayCount) * 100),
    })
  );

  const favoriteWeekday = weekdays.reduce(
    (best, cur) => (cur.count > best.count ? cur : best),
    weekdays[0]
  );

  const weekendCount = weekdayTotals[0] + weekdayTotals[6];
  const weekendPercentage =
    calendarSum > 0 ? Math.round((weekendCount / calendarSum) * 100) : 0;

  const totalContributions = cc.contributionCalendar.totalContributions;
  const commits = cc.totalCommitContributions;
  const pullRequests = cc.totalPullRequestContributions;
  const issues = cc.totalIssueContributions;
  const reviews = cc.totalPullRequestReviewContributions;
  const restrictedContributionsCount = cc.restrictedContributionsCount;

  const { languages, oneLiner: languageOneLiner } = computeLanguages(raw, year);

  const publicRepoContribs = cc.commitContributionsByRepository.filter(
    (item) => !item.repository.isPrivate
  );

  const sortedRepos: RepoStat[] = [...publicRepoContribs]
    .sort((a, b) => b.contributions.totalCount - a.contributions.totalCount)
    .slice(0, 4)
    .map((item) => ({
      name: item.repository.name,
      owner: item.repository.owner.login,
      fullName: `${item.repository.owner.login}/${item.repository.name}`,
      url: item.repository.url,
      stars: item.repository.stargazerCount,
      commits: item.contributions.totalCount,
      primaryLanguage: item.repository.primaryLanguage
        ? {
            name: item.repository.primaryLanguage.name,
            color:
              item.repository.primaryLanguage.color || FALLBACK_LANG_COLOR,
          }
        : null,
    }));

  const totalStarsAcrossTopRepos = sortedRepos.reduce(
    (sum, r) => sum + r.stars,
    0
  );
  const hasExternalStarredRepo = sortedRepos.some(
    (r) => r.owner.toLowerCase() !== raw.login.toLowerCase() && r.stars >= 100
  );

  const tier = computeTier(totalContributions);
  const archetype = computeArchetype({
    totalContributions,
    weekendPercentage,
    commits,
    pullRequests,
    issues,
    reviews,
    longestStreakDays: longestStreak.days,
    languageCount: languages.length,
    topLanguagePct: languages[0]?.percentage ?? 0,
    totalStarsAcrossTopRepos,
    hasExternalStarredRepo,
  });

  const comments = computeComments({
    login: raw.login,
    year,
    totalContributions,
    activeDays,
    activeDaysPercentage,
    longestStreakDays: longestStreak.days,
    busiestDayCount: busiestDay.count,
    weekendPercentage,
    topLang: languages[0]?.name ?? null,
    topLangPct: languages[0]?.percentage ?? 0,
    topRepo: sortedRepos[0],
    commits,
    pullRequests,
    issues,
    reviews,
    archetypeId: archetype.id,
  });

  return {
    user: {
      login: raw.login,
      name: raw.name || raw.login,
      avatarUrl: raw.avatarUrl,
      bio: raw.bio ?? null,
      createdAt: raw.createdAt,
      followers: raw.followers.totalCount,
      following: raw.following.totalCount,
    },
    year,
    isGhostYear: totalContributions === 0,
    hasPrivateContributions: restrictedContributionsCount > 0,
    restrictedContributionsCount,
    totalContributions,
    tier,
    commits,
    pullRequests,
    issues,
    reviews,
    longestStreak,
    currentStreak,
    busiestDay,
    mostActiveMonth: {
      month: mostActiveMonth.month,
      count: mostActiveMonth.count,
    },
    favoriteWeekday: {
      day: favoriteWeekday.day,
      count: favoriteWeekday.count,
    },
    activeDays,
    totalDaysInYear,
    activeDaysPercentage,
    weekendPercentage,
    weekdays,
    months,
    weeks: allWeeks,
    languages,
    languageOneLiner,
    topRepos: sortedRepos,
    totalStarsAcrossTopRepos,
    totalPublicReposTouched: publicRepoContribs.length,
    archetype,
    comments,
    generatedAt: new Date().toISOString(),
  };
}
