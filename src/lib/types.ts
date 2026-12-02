export type SupportedYear = 2025 | 2026;
export type ToneMode = "hype" | "roast";

export interface SlideCommentSet {
  opener: string;
  streaks: string;
  heatmap: string;
  languages: string;
  repos: string;
  persona: string;
  summary: string;
}

export interface ContributionDay {
  date: string;
  contributionCount: number;
  weekday: number; // 0 = Sun ... 6 = Sat
}

export interface ContributionWeek {
  contributionDays: ContributionDay[];
}

export interface LanguageStat {
  name: string;
  color: string;
  bytes: number;
  percentage: number;
}

export interface RepoStat {
  name: string;
  owner: string;
  fullName: string;
  url: string;
  stars: number;
  commits: number;
  primaryLanguage: {
    name: string;
    color: string;
  } | null;
}

export type ArchetypeId =
  | "weekend-architect"
  | "pr-machine"
  | "code-guardian"
  | "polyglot-builder"
  | "streak-monster"
  | "silent-shipper"
  | "open-source-catalyst"
  | "relentless-grinder"
  | "stealth-ghost";

export interface DeveloperArchetype {
  id: ArchetypeId;
  title: string;
  tagline: string;
  description: string;
  accentColor: string;
  badgeLabel: string;
}

export interface TierBadge {
  label: string;
  percentileText: string;
  color: string;
}

export interface StreakInfo {
  days: number;
  startDate: string | null;
  endDate: string | null;
}

export interface WeekdayStat {
  day: string; // "Mon" .. "Sun"
  short: string; // "M" .. "S"
  count: number;
  percentage: number;
}

export interface MonthStat {
  month: string; // "Jan" .. "Dec"
  count: number;
}

export interface GitWrapUser {
  login: string;
  name: string;
  avatarUrl: string;
  bio: string | null;
  createdAt: string;
  followers: number;
  following: number;
}

export interface GitWrapData {
  user: GitWrapUser;
  year: SupportedYear;
  isGhostYear: boolean;
  hasPrivateContributions: boolean;
  restrictedContributionsCount: number;
  totalContributions: number;
  tier: TierBadge;
  commits: number;
  pullRequests: number;
  issues: number;
  reviews: number;
  longestStreak: StreakInfo;
  currentStreak: StreakInfo;
  busiestDay: {
    date: string | null;
    count: number;
  };
  mostActiveMonth: {
    month: string;
    count: number;
  };
  favoriteWeekday: {
    day: string;
    count: number;
  };
  activeDays: number;
  totalDaysInYear: number;
  activeDaysPercentage: number;
  weekendPercentage: number;
  weekdays: WeekdayStat[]; // Ordered Mon -> Sun
  months: MonthStat[]; // Jan -> Dec
  weeks: ContributionWeek[];
  languages: LanguageStat[];
  languageOneLiner: string;
  topRepos: RepoStat[];
  totalStarsAcrossTopRepos: number;
  totalPublicReposTouched: number;
  archetype: DeveloperArchetype;
  comments: {
    hype: SlideCommentSet;
    roast: SlideCommentSet;
  };
  generatedAt: string;
}
