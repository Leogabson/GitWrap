"use client";

import {
  Check,
  ChevronDown,
  ChevronUp,
  FileCode2,
  GitCompare,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { GitHubStarButton } from "@/components/GitHubStarButton";
import { GitwrapLogo } from "@/components/GitwrapLogo";
import { ShareBar } from "@/components/ShareBar";
import { parseGitHubInput } from "@/lib/github";
import type { GitWrapData, ToneMode } from "@/lib/types";
import {
  cn,
  formatNumber,
  formatShortNumber,
  getSlideComment,
} from "@/lib/utils";

export type ArtifactMode = "ide" | "neofetch" | "diff";

interface SlideProps {
  data: GitWrapData;
  mode: ToneMode;
  artifactMode?: ArtifactMode;
  onArtifactModeChange?: (m: ArtifactMode) => void;
  selfAwareUnlocked?: boolean;
}

type SyntaxThemeId = "obsidian" | "tokyo-night" | "matrix" | "monochrome";
type CardFormat = "9:16" | "1:1";
type StampId =
  | "NONE"
  | "SHIPPED TO PROD"
  | "LGTM"
  | "WORKS ON MY MACHINE"
  | "NO SLEEP"
  | "SELF-AWARE";

interface SyntaxTheme {
  id: SyntaxThemeId;
  name: string;
  swatch: string;
  bg: string;
  surface: string;
  border: string;
  keyText: string;
  numText: string;
  addText: string;
  commentText: string;
  primaryText: string;
  heatActive: string;
  heatMid: string;
  heatLow: string;
}

const SYNTAX_THEMES: Record<SyntaxThemeId, SyntaxTheme> = {
  obsidian: {
    id: "obsidian",
    name: "Obsidian",
    swatch: "bg-zinc-900 border-emerald-400",
    bg: "bg-[#09090B]",
    surface: "bg-zinc-900/75",
    border: "border-white/15",
    keyText: "text-cyan-400",
    numText: "text-amber-400",
    addText: "text-emerald-400",
    commentText: "text-slate-500",
    primaryText: "text-zinc-100",
    heatActive: "bg-emerald-400",
    heatMid: "bg-emerald-600",
    heatLow: "bg-emerald-950",
  },
  "tokyo-night": {
    id: "tokyo-night",
    name: "Tokyo Night",
    swatch: "bg-[#1A1B26] border-[#7AA2F7]",
    bg: "bg-[#1A1B26]",
    surface: "bg-[#24283B]/80",
    border: "border-[#414868]",
    keyText: "text-[#7AA2F7]",
    numText: "text-[#FF9E64]",
    addText: "text-[#9ECE6A]",
    commentText: "text-[#565F89]",
    primaryText: "text-[#C0CAF5]",
    heatActive: "bg-[#9ECE6A]",
    heatMid: "bg-[#73DACA]",
    heatLow: "bg-[#292E42]",
  },
  matrix: {
    id: "matrix",
    name: "Matrix",
    swatch: "bg-[#021008] border-emerald-300",
    bg: "bg-[#021008]",
    surface: "bg-emerald-950/50",
    border: "border-emerald-800/60",
    keyText: "text-emerald-300",
    numText: "text-lime-300",
    addText: "text-emerald-400",
    commentText: "text-emerald-700",
    primaryText: "text-emerald-50",
    heatActive: "bg-emerald-300",
    heatMid: "bg-emerald-500",
    heatLow: "bg-emerald-900",
  },
  monochrome: {
    id: "monochrome",
    name: "Monochrome",
    swatch: "bg-zinc-950 border-white",
    bg: "bg-zinc-950",
    surface: "bg-zinc-900/90",
    border: "border-zinc-700",
    keyText: "text-zinc-300",
    numText: "text-white",
    addText: "text-zinc-200",
    commentText: "text-zinc-500",
    primaryText: "text-white",
    heatActive: "bg-white",
    heatMid: "bg-zinc-400",
    heatLow: "bg-zinc-700",
  },
};

const PALETTE_SWATCHES = [
  "bg-zinc-800",
  "bg-rose-500",
  "bg-emerald-400",
  "bg-amber-400",
  "bg-cyan-400",
  "bg-violet-400",
  "bg-sky-400",
  "bg-zinc-200",
];

function renderDiffBar(percentage: number): string {
  const total = 10;
  const filled = Math.max(1, Math.round((percentage / 100) * total));
  return "+".repeat(filled) + "-".repeat(total - filled);
}

export function SummaryCardSlide({
  data,
  mode,
  artifactMode: controlledArtifact,
  onArtifactModeChange,
  selfAwareUnlocked = false,
}: SlideProps) {
  const router = useRouter();
  const cardRef = useRef<HTMLDivElement>(null);
  const [localArtifact, setLocalArtifact] = useState<ArtifactMode>("ide");
  const artifactMode = controlledArtifact ?? localArtifact;
  const setArtifactMode = (m: ArtifactMode) => {
    setLocalArtifact(m);
    onArtifactModeChange?.(m);
  };

  const [themeId, setThemeId] = useState<SyntaxThemeId>("obsidian");
  const [format, setFormat] = useState<CardFormat>("9:16");
  const [toast, setToast] = useState<string | null>(null);
  const [diffModalOpen, setDiffModalOpen] = useState(false);
  const [opponentInput, setOpponentInput] = useState("");
  const [opponentError, setOpponentError] = useState<string | null>(null);

  // Interactive Heatmap Tooltip
  const [hoveredDay, setHoveredDay] = useState<{
    date: string;
    count: number;
  } | null>(null);

  // Card Customizer & Stamps
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [showStreak, setShowStreak] = useState(true);
  const [showTopRepo, setShowTopRepo] = useState(true);
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [showComment, setShowComment] = useState(true);
  const [stamp, setStamp] = useState<StampId>(
    selfAwareUnlocked ? "SELF-AWARE" : "NONE"
  );

  const availableStamps: StampId[] = [
    "NONE",
    "SHIPPED TO PROD",
    "LGTM",
    "WORKS ON MY MACHINE",
    "NO SLEEP",
    ...(selfAwareUnlocked ? (["SELF-AWARE"] as const) : []),
  ];

  const theme = SYNTAX_THEMES[themeId];
  const proxiedAvatar = `/api/avatar?url=${encodeURIComponent(data.user.avatarUrl)}`;
  const topLangs = data.languages.slice(0, 3);
  const topRepo = data.topRepos[0];
  const comment = getSlideComment(data, mode, "summary");

  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_APP_URL || "https://usegitwrap.vercel.app";
  const shareUrl = `${origin}/wrap/${data.user.login}?year=${data.year}`;
  const ogUrl = `${origin}/api/og/${data.user.login}?year=${data.year}`;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  }, []);

  const handleCopyReadme = useCallback(async () => {
    const markdown = `[![My ${data.year} Gitwrap](${ogUrl})](${shareUrl})`;
    try {
      await navigator.clipboard.writeText(markdown);
      showToast("Copied Markdown snippet to clipboard");
    } catch {
      // Clipboard unavailable
    }
  }, [data.year, ogUrl, shareUrl, showToast]);

  return (
    <div
      className="flex h-full w-full flex-col items-center justify-between overflow-y-auto px-4 py-3 sm:px-5"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Controls Row: Artifact Mode + Syntax Theme + Format */}
      <div className="mb-2 flex w-full flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
        <div
          role="group"
          aria-label="Artifact layout"
          className="inline-flex rounded border border-white/10 bg-zinc-900 p-0.5"
        >
          {(
            [
              { id: "ide", label: "IDE" },
              { id: "neofetch", label: "neofetch" },
              { id: "diff", label: "git diff" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setArtifactMode(item.id)}
              className={cn(
                "rounded-sm px-2 py-1 font-semibold transition-colors",
                artifactMode === item.id
                  ? "bg-zinc-800 text-emerald-400"
                  : "text-slate-400 hover:text-white"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            {(Object.values(SYNTAX_THEMES) as SyntaxTheme[]).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setThemeId(t.id)}
                title={t.name}
                aria-label={`Syntax theme: ${t.name}`}
                className={cn(
                  "h-4 w-4 rounded-sm border-2 transition-transform",
                  t.swatch,
                  themeId === t.id
                    ? "scale-110 ring-1 ring-white"
                    : "opacity-55 hover:opacity-100"
                )}
              />
            ))}
          </div>

          <div className="inline-flex rounded border border-white/10 bg-zinc-900 p-0.5">
            {(["9:16", "1:1"] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setFormat(fmt)}
                className={cn(
                  "rounded-sm px-1.5 py-0.5 transition-colors",
                  format === fmt
                    ? "bg-zinc-800 text-white"
                    : "text-slate-500 hover:text-slate-300"
                )}
              >
                {fmt}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Customize Card Drawer Toggle + Panel */}
      <div className="mb-2 w-full max-w-[360px] font-mono text-[10px]">
        <button
          type="button"
          onClick={() => setCustomizerOpen((o) => !o)}
          className="flex w-full items-center justify-between rounded border border-white/10 bg-zinc-900/70 px-2.5 py-1 text-slate-300 transition hover:border-cyan-400/40"
        >
          <span className="flex items-center gap-1.5">
            <SlidersHorizontal className="h-3 w-3 text-cyan-400" />
            Customize Card &amp; Stamps
          </span>
          {customizerOpen ? (
            <ChevronUp className="h-3 w-3" />
          ) : (
            <ChevronDown className="h-3 w-3" />
          )}
        </button>

        {customizerOpen && (
          <div className="mt-1.5 space-y-2 rounded border border-white/10 bg-zinc-900/90 p-2.5">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { label: "Streak", val: showStreak, set: setShowStreak },
                  { label: "Top Repo", val: showTopRepo, set: setShowTopRepo },
                  { label: "Heatmap", val: showHeatmap, set: setShowHeatmap },
                  { label: "Comment", val: showComment, set: setShowComment },
                ] as const
              ).map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => item.set(!item.val)}
                  className={cn(
                    "rounded border px-2 py-0.5 transition",
                    item.val
                      ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                      : "border-white/10 bg-zinc-950 text-slate-500"
                  )}
                >
                  {item.val ? "✓ " : ""}
                  {item.label}
                </button>
              ))}
            </div>

            <div>
              <span className="mb-1 block text-[9px] text-slate-400 uppercase">
                Dev Stamp
              </span>
              <div className="flex flex-wrap gap-1">
                {availableStamps.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStamp(s)}
                    className={cn(
                      "rounded border px-1.5 py-0.5 text-[9px] transition",
                      stamp === s
                        ? "border-amber-400/60 bg-amber-500/20 text-amber-300"
                        : "border-white/10 bg-zinc-950 text-slate-400 hover:text-white"
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Exportable Artifact Card */}
      <div
        ref={cardRef}
        className={cn(
          "relative flex w-full flex-col justify-between overflow-hidden rounded-lg border font-mono shadow-2xl",
          theme.bg,
          theme.border,
          format === "1:1" ? "aspect-square max-w-[360px]" : "max-w-[350px]"
        )}
      >
        {/* Optional Angled Dev Stamp */}
        {stamp !== "NONE" && (
          <div className="pointer-events-none absolute right-2.5 top-8 z-10 -rotate-6 rounded border border-amber-400/70 bg-amber-500/15 px-2 py-0.5 text-[8px] font-extrabold tracking-wider text-amber-300 shadow-sm">
            {stamp}
          </div>
        )}

        {artifactMode === "ide" && (
          <div className="flex h-full flex-col justify-between p-3.5">
            <div
              className={cn(
                "flex items-center justify-between border-b pb-2 text-[10px]",
                theme.border
              )}
            >
              <span className={theme.keyText}>{data.user.login}.wrap.ts</span>
              <span className={theme.addText}>v{data.year}.0</span>
            </div>

            <div className="mt-2 flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={proxiedAvatar}
                alt={data.user.login}
                crossOrigin="anonymous"
                className="h-10 w-10 rounded-md border border-white/15 object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className={cn("truncate text-xs font-bold", theme.primaryText)}>
                  {data.user.name}
                </p>
                <p className={cn("truncate text-[10px]", theme.keyText)}>
                  @{data.user.login} · {data.archetype.title}
                </p>
              </div>
            </div>

            {/* Metrics Grid */}
            <div
              className={cn(
                "mt-2 grid gap-2",
                showStreak ? "grid-cols-2" : "grid-cols-1"
              )}
            >
              <div className={cn("rounded-md border p-2", theme.surface, theme.border)}>
                <span className={cn("text-[9px] uppercase", theme.commentText)}>
                  contributions
                </span>
                <p className={cn("mt-0.5 text-xl font-extrabold", theme.numText)}>
                  {formatNumber(data.totalContributions)}
                </p>
              </div>
              {showStreak && (
                <div className={cn("rounded-md border p-2", theme.surface, theme.border)}>
                  <span className={cn("text-[9px] uppercase", theme.commentText)}>
                    longest_streak
                  </span>
                  <p className={cn("mt-0.5 text-xl font-extrabold", theme.addText)}>
                    {data.longestStreak.days}d
                  </p>
                </div>
              )}
            </div>

            {/* Stack + Top Repo */}
            <div
              className={cn(
                "mt-2 grid gap-2 text-[10px]",
                showTopRepo ? "grid-cols-2" : "grid-cols-1"
              )}
            >
              <div className={cn("rounded-md border p-2", theme.surface, theme.border)}>
                <span className={cn("text-[9px] uppercase", theme.commentText)}>
                  top_stack
                </span>
                <div className="mt-1 space-y-0.5">
                  {topLangs.length > 0 ? (
                    topLangs.map((lang) => (
                      <div key={lang.name} className="flex justify-between">
                        <span className={cn("truncate", theme.primaryText)}>
                          {lang.name}
                        </span>
                        <span className={theme.numText}>{lang.percentage}%</span>
                      </div>
                    ))
                  ) : (
                    <span className={theme.commentText}>—</span>
                  )}
                </div>
              </div>

              {showTopRepo && (
                <div
                  className={cn(
                    "flex flex-col justify-between rounded-md border p-2",
                    theme.surface,
                    theme.border
                  )}
                >
                  <span className={cn("text-[9px] uppercase", theme.commentText)}>
                    top_repo
                  </span>
                  {topRepo ? (
                    <div className="mt-1">
                      <p className={cn("truncate font-bold", theme.keyText)}>
                        {topRepo.name}
                      </p>
                      <p className={cn("text-[9px]", theme.commentText)}>
                        +{topRepo.commits} · ★{formatShortNumber(topRepo.stars)}
                      </p>
                    </div>
                  ) : (
                    <span className={theme.commentText}>none</span>
                  )}
                </div>
              )}
            </div>

            {/* Interactive Mini Heatmap */}
            {showHeatmap && (
              <div
                className={cn(
                  "relative mt-2 rounded-md border p-1.5",
                  theme.surface,
                  theme.border
                )}
                onMouseLeave={() => setHoveredDay(null)}
              >
                {hoveredDay && (
                  <div
                    data-html2canvas-ignore="true"
                    className="pointer-events-none absolute -top-6 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded border border-white/15 bg-zinc-950 px-2 py-0.5 text-[9px] text-emerald-300 shadow-lg"
                  >
                    {hoveredDay.date}: {hoveredDay.count} contribs
                  </div>
                )}
                <div className="flex gap-[1.5px]">
                  {data.weeks.slice(0, 46).map((week, wIdx) => (
                    <div key={wIdx} className="flex flex-1 flex-col gap-[1.5px]">
                      {week.contributionDays.map((day) => {
                        const c = day.contributionCount;
                        const cls =
                          c === 0
                            ? "bg-zinc-800/70"
                            : c >= 8
                              ? theme.heatActive
                              : c >= 3
                                ? theme.heatMid
                                : theme.heatLow;
                        return (
                          <div
                            key={day.date}
                            onMouseEnter={() =>
                              setHoveredDay({ date: day.date, count: c })
                            }
                            onClick={() =>
                              setHoveredDay({ date: day.date, count: c })
                            }
                            className={cn(
                              "aspect-square w-full cursor-crosshair rounded-[1px]",
                              cls
                            )}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Comment + Footer */}
            <div className="mt-2">
              {showComment && (
                <p className={cn("truncate text-[9px]", theme.commentText)}>
                  {comment}
                </p>
              )}
              <div className="mt-1.5 flex items-center justify-between text-[9px]">
                <GitwrapLogo
                  size={13}
                  textClassName={cn("text-[9px]", theme.addText)}
                />
                <span className={theme.commentText}>
                  {data.activeDays} active days
                </span>
              </div>
            </div>
          </div>
        )}

        {artifactMode === "neofetch" && (
          <div className="flex h-full flex-col justify-between p-3.5 text-[10px]">
            <div
              className={cn(
                "border-b pb-1.5 text-[10px]",
                theme.border,
                theme.commentText
              )}
            >
              $ neofetch --github @{data.user.login}
            </div>

            <div className="my-auto flex items-center gap-3 py-2">
              <div className="flex shrink-0 flex-col items-center gap-1.5">
                <div className={cn("rounded-md border p-1", theme.border, theme.surface)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={proxiedAvatar}
                    alt={data.user.login}
                    crossOrigin="anonymous"
                    className="h-20 w-20 rounded-sm object-cover"
                  />
                </div>
                <span className={cn("text-[9px]", theme.addText)}>
                  [{data.tier.label}]
                </span>
              </div>

              <div className="min-w-0 flex-1 space-y-1 leading-tight">
                <p className={cn("truncate font-bold", theme.addText)}>
                  {data.user.login}
                  <span className={theme.primaryText}>@github</span>
                </p>
                <p className={theme.commentText}>----------------</p>
                <p className="truncate">
                  <span className={theme.keyText}>Year:</span>{" "}
                  <span className={theme.numText}>{data.year}</span>
                </p>
                <p className="truncate">
                  <span className={theme.keyText}>Contribs:</span>{" "}
                  <span className={theme.numText}>
                    {formatNumber(data.totalContributions)}
                  </span>
                </p>
                {showStreak && (
                  <p className="truncate">
                    <span className={theme.keyText}>Streak:</span>{" "}
                    <span className={theme.addText}>
                      {data.longestStreak.days} days
                    </span>
                  </p>
                )}
                <p className="truncate">
                  <span className={theme.keyText}>Top Stack:</span>{" "}
                  <span className={theme.primaryText}>
                    {topLangs.map((l) => l.name).join(", ") || "—"}
                  </span>
                </p>
                {showTopRepo && (
                  <p className="truncate">
                    <span className={theme.keyText}>Top Repo:</span>{" "}
                    <span className={theme.primaryText}>
                      {topRepo ? topRepo.name : "—"}
                    </span>
                  </p>
                )}
                <p className="truncate">
                  <span className={theme.keyText}>Class:</span>{" "}
                  <span className={theme.primaryText}>{data.archetype.title}</span>
                </p>
              </div>
            </div>

            <div>
              {showComment && (
                <p className={cn("mb-2 truncate text-[9px]", theme.commentText)}>
                  {comment}
                </p>
              )}
              <div className="flex items-center justify-between">
                <div className="flex gap-1">
                  {PALETTE_SWATCHES.map((sw, i) => (
                    <span key={i} className={cn("h-2.5 w-4 rounded-[1px]", sw)} />
                  ))}
                </div>
                <GitwrapLogo
                  size={12}
                  textClassName={cn("text-[9px]", theme.commentText)}
                />
              </div>
            </div>
          </div>
        )}

        {artifactMode === "diff" && (
          <div className="flex h-full flex-col justify-between p-3.5 text-[10px]">
            <div
              className={cn(
                "flex items-center justify-between border-b pb-2",
                theme.border
              )}
            >
              <span className={cn("font-bold", theme.primaryText)}>
                CHANGELOG v{data.year}.0.0
              </span>
              <span className={theme.keyText}>@{data.user.login}</span>
            </div>

            <div className="my-auto space-y-1.5 py-2">
              <p className={theme.commentText}>
                diff --git a/{data.year - 1} b/{data.year}
              </p>
              <p className={theme.addText}>
                + {formatNumber(data.totalContributions)} total_contributions
              </p>
              <p className={theme.addText}>
                + {data.activeDays} active_days ({data.activeDaysPercentage}%)
              </p>
              {showStreak && (
                <p className={theme.addText}>
                  + {data.longestStreak.days}d longest_streak
                </p>
              )}
              <p className={theme.addText}>
                + {data.pullRequests} pull_requests | +{data.reviews} reviews
              </p>

              <div className={cn("mt-2 border-t pt-2", theme.border)}>
                <p className={cn("mb-1", theme.commentText)}>
                  {`# language_dna --stat`}
                </p>
                {topLangs.length > 0 ? (
                  topLangs.map((lang) => (
                    <div
                      key={lang.name}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className={cn("w-20 truncate", theme.primaryText)}>
                        {lang.name}
                      </span>
                      <span className={theme.addText}>
                        {renderDiffBar(lang.percentage)}
                      </span>
                      <span className={theme.numText}>{lang.percentage}%</span>
                    </div>
                  ))
                ) : (
                  <span className={theme.commentText}>0 files changed</span>
                )}
              </div>

              {showTopRepo && topRepo && (
                <p className={cn("truncate pt-1", theme.keyText)}>
                  * top_repo: {topRepo.fullName} (+{topRepo.commits})
                </p>
              )}
            </div>

            <div className={cn("border-t pt-2", theme.border)}>
              {showComment && (
                <p className={cn("mb-1 truncate text-[9px]", theme.commentText)}>
                  {comment}
                </p>
              )}
              <div className="flex items-center justify-between text-[9px]">
                <span className={theme.numText}>
                  commit {data.year}a9f · {data.archetype.badgeLabel}
                </span>
                <GitwrapLogo
                  size={12}
                  textClassName={cn("text-[9px]", theme.addText)}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Terminal Toast */}
      {toast && (
        <div className="mt-2 rounded border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] text-emerald-300">
          <Check className="mr-1.5 inline h-3 w-3" />
          {toast}
        </div>
      )}

      {/* Smart ShareBar + Secondary Actions */}
      <div className="mt-2.5 flex w-full max-w-[360px] flex-col gap-1.5 font-mono">
        <ShareBar
          cardRef={cardRef}
          target={{ kind: "single", data, mode }}
          onToast={showToast}
        />

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={handleCopyReadme}
            className="inline-flex items-center justify-center gap-1 rounded-md border border-white/10 bg-zinc-900 px-2 py-1.5 text-[11px] text-zinc-200 transition hover:border-emerald-400/40 hover:text-emerald-300"
          >
            <FileCode2 className="h-3 w-3" />
            <span>README.md</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setOpponentError(null);
              setDiffModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-1 rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2 py-1.5 text-[11px] font-semibold text-cyan-300 transition hover:bg-cyan-500/20"
          >
            <GitCompare className="h-3 w-3" />
            <span>Challenge / Diff</span>
          </button>
        </div>

        <GitHubStarButton variant="banner" className="mt-0.5" />
      </div>

      {/* Challenge / Diff Modal */}
      {diffModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-lg border border-white/15 bg-zinc-950 p-4 font-mono shadow-2xl">
            <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2 text-xs">
              <span className="flex items-center gap-1.5 text-cyan-400">
                <GitCompare className="h-3.5 w-3.5" />
                git diff @{data.user.login}..opponent
              </span>
              <button
                type="button"
                onClick={() => setDiffModalOpen(false)}
                aria-label="Close modal"
                className="text-slate-500 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const parsed = parseGitHubInput(opponentInput);
                if (!parsed) {
                  setOpponentError(
                    "// ERR: Enter a valid GitHub handle or URL."
                  );
                  return;
                }
                setDiffModalOpen(false);
                router.push(
                  `/diff/${encodeURIComponent(data.user.login)}/${encodeURIComponent(parsed)}?year=${data.year}`
                );
              }}
              className="space-y-3"
            >
              <label className="block text-[11px] text-slate-400">
                Enter opponent&apos;s GitHub handle or URL:
              </label>
              <input
                type="text"
                value={opponentInput}
                onChange={(e) => {
                  setOpponentInput(e.target.value);
                  if (opponentError) setOpponentError(null);
                }}
                placeholder="e.g. @leerob or github.com/shadcn"
                className="w-full rounded-md border border-white/10 bg-zinc-900 px-3 py-2 text-xs text-white placeholder:text-zinc-600 focus:border-cyan-400/50 focus:outline-none"
                autoFocus
              />
              {opponentError && (
                <p className="text-[11px] text-rose-400">{opponentError}</p>
              )}
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-cyan-400 px-3 py-2 text-xs font-bold text-zinc-950 transition hover:bg-cyan-300"
              >
                <GitCompare className="h-3.5 w-3.5" />
                <span>Run git diff</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
