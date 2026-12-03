"use client";

import { motion } from "framer-motion";
import {
  ArrowLeftRight,
  Check,
  Copy,
  GitBranch,
  Home,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useMemo, useRef, useState } from "react";
import { GitHubStarButton } from "@/components/GitHubStarButton";
import { GitwrapIcon } from "@/components/GitwrapLogo";
import { ShareBar } from "@/components/ShareBar";
import type { GitWrapData, ToneMode } from "@/lib/types";
import { cn, formatNumber, formatShortNumber } from "@/lib/utils";

interface DiffComparisonViewProps {
  userA: GitWrapData;
  userB: GitWrapData;
}

interface DiffMetricRow {
  key: string;
  label: string;
  valA: number;
  valB: number;
  displayA: string;
  displayB: string;
  unit?: string;
  showPctLead?: boolean;
}

function getWeekSums(data: GitWrapData): number[] {
  return data.weeks.slice(0, 53).map((w) =>
    w.contributionDays.reduce((s, d) => s + d.contributionCount, 0)
  );
}

function buildLinePath(sums: number[], maxVal: number): string {
  if (sums.length === 0) return "";
  const width = 600;
  const height = 110;
  const step = width / Math.max(1, sums.length - 1);
  return sums
    .map((sum, idx) => {
      const x = (idx * step).toFixed(1);
      const y = (height - 8 - (sum / Math.max(1, maxVal)) * (height - 18)).toFixed(1);
      return `${idx === 0 ? "M" : "L"} ${x},${y}`;
    })
    .join(" ");
}

export function DiffComparisonView({ userA, userB }: DiffComparisonViewProps) {
  const diffCardRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<ToneMode>("hype");
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  }, []);

  const avatarA = `/api/avatar?url=${encodeURIComponent(userA.user.avatarUrl)}`;
  const avatarB = `/api/avatar?url=${encodeURIComponent(userB.user.avatarUrl)}`;

  const collabA = userA.pullRequests + userA.reviews;
  const collabB = userB.pullRequests + userB.reviews;

  const rows: DiffMetricRow[] = [
    {
      key: "total_contributions",
      label: "Total Contributions",
      valA: userA.totalContributions,
      valB: userB.totalContributions,
      displayA: formatNumber(userA.totalContributions),
      displayB: formatNumber(userB.totalContributions),
      showPctLead: true,
    },
    {
      key: "longest_streak",
      label: "Longest Streak",
      valA: userA.longestStreak.days,
      valB: userB.longestStreak.days,
      displayA: `${userA.longestStreak.days}d`,
      displayB: `${userB.longestStreak.days}d`,
      unit: "d",
    },
    {
      key: "active_days",
      label: "Active Days",
      valA: userA.activeDays,
      valB: userB.activeDays,
      displayA: `${userA.activeDays}/${userA.totalDaysInYear}`,
      displayB: `${userB.activeDays}/${userB.totalDaysInYear}`,
      unit: "d",
    },
    {
      key: "prs_and_reviews",
      label: "PRs & Reviews",
      valA: collabA,
      valB: collabB,
      displayA: formatNumber(collabA),
      displayB: formatNumber(collabB),
    },
    {
      key: "top_repo_stars",
      label: "Top Repo Stars",
      valA: userA.totalStarsAcrossTopRepos,
      valB: userB.totalStarsAcrossTopRepos,
      displayA: `★ ${formatShortNumber(userA.totalStarsAcrossTopRepos)}`,
      displayB: `★ ${formatShortNumber(userB.totalStarsAcrossTopRepos)}`,
    },
    {
      key: "language_diversity",
      label: "Language Diversity",
      valA: userA.languages.length,
      valB: userB.languages.length,
      displayA: `${userA.languages.length} langs`,
      displayB: `${userB.languages.length} langs`,
    },
  ];

  let winsA = 0;
  let winsB = 0;
  for (const r of rows) {
    if (r.valA > r.valB) winsA += 1;
    else if (r.valB > r.valA) winsB += 1;
  }

  const { pathA, pathB } = useMemo(() => {
    const sumsA = getWeekSums(userA);
    const sumsB = getWeekSums(userB);
    const maxVal = Math.max(1, ...sumsA, ...sumsB);
    return {
      pathA: buildLinePath(sumsA, maxVal),
      pathB: buildLinePath(sumsB, maxVal),
    };
  }, [userA, userB]);

  const verdictComment = useMemo(() => {
    const leader = winsA >= winsB ? userA : userB;
    const trailer = winsA >= winsB ? userB : userA;
    if (winsA === winsB) {
      return mode === "hype"
        ? `// Deadlocked ${winsA}-${winsB}: two shipping machines neck and neck.`
        : `// ${winsA}-${winsB} tie. Both of you need to step away from the keyboard.`;
    }
    return mode === "hype"
      ? `// @${leader.user.login} takes the diff ${Math.max(winsA, winsB)}-${Math.min(winsA, winsB)} over @${trailer.user.login}.`
      : `// @${leader.user.login} ratioed @${trailer.user.login} (${Math.max(winsA, winsB)}-${Math.min(winsA, winsB)}). Time for @${trailer.user.login} to push some commits.`;
  }, [mode, userA, userB, winsA, winsB]);

  const handleCopyDiff = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <main className="relative min-h-screen bg-[#09090B] px-3 py-6 sm:px-6">
      <div className="bg-dot-matrix pointer-events-none fixed inset-0 opacity-65" />

      <div
        ref={diffCardRef}
        className="relative z-10 mx-auto max-w-4xl overflow-hidden rounded-lg border border-white/10 bg-zinc-950 shadow-2xl"
      >
        {/* Top IDE Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-zinc-900/75 px-4 py-3 font-mono text-xs">
          <div className="flex min-w-0 items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border border-white/10 bg-zinc-950 text-zinc-400 transition hover:text-white"
              title="Back to Home"
            >
              <Home className="h-3.5 w-3.5" />
            </Link>
            <div className="flex min-w-0 items-center gap-2 truncate">
              <GitwrapIcon size={18} />
              <span className="truncate text-slate-300">
                $ git diff --stat{" "}
                <span className="text-cyan-400">@{userA.user.login}</span>..
                <span className="text-emerald-400">@{userB.user.login}</span>{" "}
                <span className="text-amber-400">--year={userA.year}</span>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <GitHubStarButton variant="navbar" />

            {/* --hype / --roast toggle */}
            <div
              role="group"
              aria-label="Tone mode"
              className="inline-flex rounded border border-white/10 bg-zinc-950 p-0.5"
            >
              <button
                type="button"
                onClick={() => setMode("hype")}
                className={cn(
                  "rounded-sm px-2 py-0.5 text-[11px] font-semibold transition-colors",
                  mode === "hype"
                    ? "bg-emerald-500/20 text-emerald-400"
                    : "text-slate-500 hover:text-slate-300"
                )}
              >
                --hype
              </button>
              <button
                type="button"
                onClick={() => setMode("roast")}
                className={cn(
                  "rounded-sm px-2 py-0.5 text-[11px] font-semibold transition-colors",
                  mode === "roast"
                    ? "bg-amber-500/20 text-amber-400"
                    : "text-slate-500 hover:text-slate-300"
                )}
              >
                --roast
              </button>
            </div>

            <Link
              href={`/diff/${encodeURIComponent(userB.user.login)}/${encodeURIComponent(userA.user.login)}?year=${userA.year}`}
              title="Swap base and head"
              className="inline-flex h-7 items-center gap-1 rounded border border-white/10 bg-zinc-950 px-2 text-[11px] text-slate-300 transition hover:border-cyan-400/40 hover:text-cyan-300"
            >
              <ArrowLeftRight className="h-3 w-3" />
              <span className="hidden sm:inline">swap</span>
            </Link>

            <button
              type="button"
              onClick={handleCopyDiff}
              className="inline-flex h-7 items-center gap-1 rounded border border-white/10 bg-zinc-950 px-2.5 text-[11px] text-slate-300 transition hover:border-emerald-400/40 hover:text-emerald-300"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-400" />
                  <span className="text-emerald-400">copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>share</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Split Profile Header */}
        <div className="grid grid-cols-1 gap-3 border-b border-white/10 bg-zinc-950/80 p-4 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
          {/* Base: userA */}
          <Link
            href={`/wrap/${encodeURIComponent(userA.user.login)}?year=${userA.year}`}
            className="flex items-center gap-3 rounded-md border border-cyan-500/30 bg-cyan-500/5 p-3 transition hover:bg-cyan-500/10"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={avatarA}
              alt={userA.user.login}
              className="h-12 w-12 rounded-md border border-cyan-400/50 object-cover"
            />
            <div className="min-w-0 flex-1 font-mono">
              <div className="flex items-center gap-2">
                <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 text-[9px] font-bold text-cyan-300">
                  BASE
                </span>
                <span className="truncate text-sm font-bold text-white">
                  @{userA.user.login}
                </span>
              </div>
              <p className="mt-1 truncate text-[11px] text-slate-400">
                {userA.archetype.title}
              </p>
            </div>
          </Link>

          {/* Scoreboard */}
          <div className="flex items-center justify-center gap-2 font-mono">
            <span className="text-2xl font-extrabold text-cyan-400">
              {winsA}
            </span>
            <span className="text-xs text-slate-500">vs</span>
            <span className="text-2xl font-extrabold text-emerald-400">
              {winsB}
            </span>
          </div>

          {/* Head: userB */}
          <Link
            href={`/wrap/${encodeURIComponent(userB.user.login)}?year=${userB.year}`}
            className="flex items-center gap-3 rounded-md border border-emerald-500/30 bg-emerald-500/5 p-3 transition hover:bg-emerald-500/10"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={avatarB}
              alt={userB.user.login}
              className="h-12 w-12 rounded-md border border-emerald-400/50 object-cover"
            />
            <div className="min-w-0 flex-1 font-mono">
              <div className="flex items-center gap-2">
                <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300">
                  HEAD
                </span>
                <span className="truncate text-sm font-bold text-white">
                  @{userB.user.login}
                </span>
              </div>
              <p className="mt-1 truncate text-[11px] text-slate-400">
                {userB.archetype.title}
              </p>
            </div>
          </Link>
        </div>

        {/* 6-Row Head-to-Head Diff Table */}
        <div className="divide-y divide-white/10 font-mono text-xs">
          {rows.map((row, idx) => {
            const diff = Math.abs(row.valA - row.valB);
            const aWins = row.valA > row.valB;
            const bWins = row.valB > row.valA;
            const tie = row.valA === row.valB;

            const pctLead =
              row.showPctLead && Math.min(row.valA, row.valB) > 0
                ? ` (${Math.round(
                    (diff / Math.min(row.valA, row.valB)) * 100
                  )}%)`
                : "";

            const deltaStr = tie
              ? "= 0"
              : `${formatNumber(diff)}${row.unit ?? ""}${pctLead}`;

            return (
              <motion.div
                key={row.key}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                className="grid grid-cols-[28px_1fr] sm:grid-cols-[36px_220px_1fr_1fr]"
              >
                {/* Gutter line number */}
                <div className="flex items-center justify-center border-r border-white/5 bg-zinc-950 text-[10px] text-slate-700">
                  {String(idx + 1).padStart(2, "0")}
                </div>

                {/* Metric Name */}
                <div className="flex flex-col justify-center border-b border-white/5 px-3 py-2.5 sm:border-b-0 sm:border-r">
                  <span className="text-[11px] font-semibold text-zinc-200">
                    {row.label}
                  </span>
                  <span className="text-[10px] text-[#64748B]">{row.key}</span>
                </div>

                {/* Base (userA) cell */}
                <div
                  className={cn(
                    "col-start-2 flex items-center justify-between px-3 py-2.5 sm:col-start-auto sm:border-r sm:border-white/5",
                    aWins
                      ? "bg-emerald-500/8"
                      : bWins
                        ? "bg-rose-500/8"
                        : "bg-zinc-900/30"
                  )}
                >
                  <span className="text-sm font-bold text-white">
                    {row.displayA}
                  </span>
                  <span
                    className={cn(
                      "rounded px-1.5 py-0.5 text-[10px] font-bold",
                      aWins
                        ? "text-emerald-400"
                        : bWins
                          ? "text-rose-400"
                          : "text-slate-500"
                    )}
                  >
                    {aWins ? `+${deltaStr}` : bWins ? `-${deltaStr}` : "= tie"}
                  </span>
                </div>

                {/* Head (userB) cell */}
                <div
                  className={cn(
                    "col-start-2 flex items-center justify-between border-t border-white/5 px-3 py-2.5 sm:col-start-auto sm:border-t-0",
                    bWins
                      ? "bg-emerald-500/8"
                      : aWins
                        ? "bg-rose-500/8"
                        : "bg-zinc-900/30"
                  )}
                >
                  <span className="text-sm font-bold text-white">
                    {row.displayB}
                  </span>
                  <span
                    className={cn(
                      "rounded px-1.5 py-0.5 text-[10px] font-bold",
                      bWins
                        ? "text-emerald-400"
                        : aWins
                          ? "text-rose-400"
                          : "text-slate-500"
                    )}
                  >
                    {bWins ? `+${deltaStr}` : aWins ? `-${deltaStr}` : "= tie"}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Side-by-side Top Language Badges */}
        <div className="grid grid-cols-1 gap-3 border-t border-white/10 bg-zinc-900/30 p-4 font-mono sm:grid-cols-2">
          <div>
            <span className="text-[10px] text-cyan-400">
              @{userA.user.login}::top_languages
            </span>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {userA.languages.slice(0, 4).map((l) => (
                <span
                  key={l.name}
                  className="inline-flex items-center gap-1.5 rounded border border-white/10 bg-zinc-950 px-2 py-0.5 text-[11px] text-zinc-200"
                >
                  <span
                    className="h-2 w-2 rounded-sm"
                    style={{ backgroundColor: l.color }}
                  />
                  {l.name} {l.percentage}%
                </span>
              ))}
            </div>
          </div>

          <div>
            <span className="text-[10px] text-emerald-400">
              @{userB.user.login}::top_languages
            </span>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {userB.languages.slice(0, 4).map((l) => (
                <span
                  key={l.name}
                  className="inline-flex items-center gap-1.5 rounded border border-white/10 bg-zinc-950 px-2 py-0.5 text-[11px] text-zinc-200"
                >
                  <span
                    className="h-2 w-2 rounded-sm"
                    style={{ backgroundColor: l.color }}
                  />
                  {l.name} {l.percentage}%
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Dual 52-Week Activity Waveform */}
        <div className="border-t border-white/10 p-4 font-mono">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="text-[#64748B]">
              {`// 52-week dual activity waveform`}
            </span>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 text-cyan-400">
                <span className="h-2 w-3 rounded-sm bg-cyan-400" />@
                {userA.user.login}
              </span>
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="h-2 w-3 rounded-sm bg-emerald-400" />@
                {userB.user.login}
              </span>
            </div>
          </div>

          <div className="rounded-md border border-white/10 bg-zinc-900/50 p-3">
            <svg
              viewBox="0 0 600 110"
              className="h-28 w-full overflow-visible"
              preserveAspectRatio="none"
            >
              {pathA && (
                <motion.path
                  d={pathA}
                  fill="none"
                  stroke="#06B6D4"
                  strokeWidth="2"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                />
              )}
              {pathB && (
                <motion.path
                  d={pathB}
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="2"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.9, delay: 0.15, ease: "easeOut" }}
                />
              )}
            </svg>
          </div>

          <p className="mt-3 text-xs text-[#64748B]">{verdictComment}</p>
        </div>

        {/* Vim Statusline */}
        <div className="flex items-center justify-between border-t border-white/10 bg-zinc-900/80 px-4 py-1.5 font-mono text-[10px] text-slate-400">
          <div className="flex items-center gap-2">
            <span className="rounded-sm bg-cyan-500/20 px-1.5 py-0.5 font-bold text-cyan-400">
              DIFF
            </span>
            <span className="flex items-center gap-1 text-emerald-400">
              <GitBranch className="h-2.5 w-2.5" />
              main
            </span>
          </div>
          <span className="text-slate-500">
            {userA.year} | utf-8 | 6 metrics
          </span>
        </div>
      </div>

      {/* Share & Export Bar */}
      <div className="relative z-10 mx-auto mt-4 max-w-md space-y-2">
        {toast && (
          <div className="rounded border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-center font-mono text-[11px] text-emerald-300">
            <Check className="mr-1.5 inline h-3 w-3" />
            {toast}
          </div>
        )}
        <ShareBar
          cardRef={diffCardRef}
          target={{
            kind: "diff",
            userA,
            userB,
            mode,
            winnerLogin:
              winsA >= winsB ? userA.user.login : userB.user.login,
            deltaContribs: Math.abs(
              userA.totalContributions - userB.totalContributions
            ),
          }}
          onToast={showToast}
        />
        <GitHubStarButton variant="banner" />
      </div>
    </main>
  );
}
