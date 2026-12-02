"use client";

import { toPng } from "html-to-image";
import {
  Check,
  Copy,
  Download,
  Flame,
  Loader2,
  Share2,
  Sparkles,
  Terminal,
} from "lucide-react";
import { useCallback, useRef, useState } from "react";
import type { GitWrapData } from "@/lib/types";
import { cn, formatNumber, formatShortNumber } from "@/lib/utils";

interface SlideProps {
  data: GitWrapData;
}

type CardThemeId = "obsidian" | "matrix" | "sunset" | "monochrome";
type CardFormat = "9:16" | "1:1";

interface CardTheme {
  id: CardThemeId;
  name: string;
  swatch: string;
  bg: string;
  border: string;
  tileBg: string;
  primaryText: string;
  accentText: string;
  secondaryAccent: string;
  heatActive: string;
  heatMid: string;
  heatLow: string;
}

const CARD_THEMES: Record<CardThemeId, CardTheme> = {
  obsidian: {
    id: "obsidian",
    name: "Cyber Obsidian",
    swatch: "from-emerald-400 via-cyan-400 to-violet-500",
    bg: "bg-[#09090B]",
    border: "border-zinc-800",
    tileBg: "bg-zinc-900/75 border-zinc-800/80",
    primaryText: "text-white",
    accentText: "text-emerald-400",
    secondaryAccent: "text-cyan-400",
    heatActive: "bg-emerald-400",
    heatMid: "bg-emerald-600",
    heatLow: "bg-emerald-900",
  },
  matrix: {
    id: "matrix",
    name: "Emerald Matrix",
    swatch: "from-emerald-300 to-teal-500",
    bg: "bg-[#03120E]",
    border: "border-emerald-900/70",
    tileBg: "bg-emerald-950/60 border-emerald-800/40",
    primaryText: "text-emerald-50",
    accentText: "text-emerald-300",
    secondaryAccent: "text-teal-300",
    heatActive: "bg-emerald-300",
    heatMid: "bg-emerald-500",
    heatLow: "bg-emerald-900",
  },
  sunset: {
    id: "sunset",
    name: "Solar Sunset",
    swatch: "from-amber-400 via-orange-500 to-rose-500",
    bg: "bg-[#140B12]",
    border: "border-rose-900/50",
    tileBg: "bg-rose-950/40 border-rose-800/35",
    primaryText: "text-amber-50",
    accentText: "text-amber-400",
    secondaryAccent: "text-rose-400",
    heatActive: "bg-amber-400",
    heatMid: "bg-orange-500",
    heatLow: "bg-rose-900",
  },
  monochrome: {
    id: "monochrome",
    name: "Minimal Mono",
    swatch: "from-zinc-100 to-zinc-500",
    bg: "bg-zinc-950",
    border: "border-zinc-700",
    tileBg: "bg-zinc-900/90 border-zinc-800",
    primaryText: "text-white",
    accentText: "text-zinc-100",
    secondaryAccent: "text-zinc-400",
    heatActive: "bg-white",
    heatMid: "bg-zinc-400",
    heatLow: "bg-zinc-700",
  },
};

export function SummaryCardSlide({ data }: SlideProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [themeId, setThemeId] = useState<CardThemeId>("obsidian");
  const [format, setFormat] = useState<CardFormat>("9:16");
  const [exporting, setExporting] = useState(false);
  const [copied, setCopied] = useState(false);

  const theme = CARD_THEMES[themeId];
  const proxiedAvatar = `/api/avatar?url=${encodeURIComponent(data.user.avatarUrl)}`;
  const topLangs = data.languages.slice(0, 3);
  const topRepo = data.topRepos[0];

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/wrap/${data.user.login}?year=${data.year}`
      : `https://gitwrap.dev/wrap/${data.user.login}?year=${data.year}`;

  const handleDownload = useCallback(async () => {
    if (!cardRef.current || exporting) return;
    setExporting(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 3,
        cacheBust: true,
      });
      const link = document.createElement("a");
      link.download = `gitwrap-${data.user.login}-${data.year}.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      // Fallback: ignore silent export failures
    } finally {
      setExporting(false);
    }
  }, [data.user.login, data.year, exporting]);

  const handleCopyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard API unavailable
    }
  }, [shareUrl]);

  const tweetText = encodeURIComponent(
    `My ${data.year} Gitwrap: ${formatNumber(data.totalContributions)} contributions, ${data.longestStreak.days}-day streak, and I'm "${data.archetype.title}". Check yours:`
  );
  const xShareHref = `https://twitter.com/intent/tweet?text=${tweetText}&url=${encodeURIComponent(shareUrl)}`;
  const linkedInHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;

  return (
    <div
      className="flex h-full w-full flex-col items-center justify-between overflow-y-auto px-4 py-4 sm:px-6"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Top Controls: Theme + Format */}
      <div className="mb-3 flex w-full flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {(Object.values(CARD_THEMES) as CardTheme[]).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setThemeId(t.id)}
              title={t.name}
              aria-label={`Theme: ${t.name}`}
              className={cn(
                "h-6 w-6 rounded-full bg-gradient-to-tr transition-transform",
                t.swatch,
                themeId === t.id
                  ? "scale-110 ring-2 ring-white ring-offset-2 ring-offset-zinc-950"
                  : "opacity-60 hover:opacity-100"
              )}
            />
          ))}
        </div>

        <div className="inline-flex rounded-lg border border-zinc-800 bg-zinc-900 p-0.5 font-mono text-[11px]">
          {(["9:16", "1:1"] as const).map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => setFormat(fmt)}
              className={cn(
                "rounded-md px-2.5 py-1 transition-colors",
                format === fmt
                  ? "bg-zinc-800 text-white"
                  : "text-zinc-500 hover:text-zinc-300"
              )}
            >
              {fmt}
            </button>
          ))}
        </div>
      </div>

      {/* Exportable Bento Card */}
      <div
        ref={cardRef}
        className={cn(
          "relative flex w-full flex-col justify-between overflow-hidden rounded-2xl border p-4 shadow-2xl transition-all",
          theme.bg,
          theme.border,
          format === "1:1" ? "aspect-square max-w-[360px]" : "max-w-[340px]"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={proxiedAvatar}
              alt={data.user.login}
              crossOrigin="anonymous"
              className="h-10 w-10 shrink-0 rounded-full border border-white/20 object-cover"
            />
            <div className="min-w-0">
              <p className={cn("truncate text-sm font-bold", theme.primaryText)}>
                {data.user.name}
              </p>
              <p className="truncate font-mono text-[11px] text-zinc-400">
                @{data.user.login}
              </p>
            </div>
          </div>

          <span
            className={cn(
              "shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold",
              theme.tileBg,
              theme.accentText
            )}
          >
            {data.year}
          </span>
        </div>

        {/* Archetype Banner */}
        <div className={cn("mt-3 rounded-xl border px-3 py-2", theme.tileBg)}>
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] tracking-wider text-zinc-400 uppercase">
              Archetype
            </span>
            <Sparkles className={cn("h-3.5 w-3.5", theme.secondaryAccent)} />
          </div>
          <p className={cn("mt-0.5 text-sm font-extrabold", theme.primaryText)}>
            {data.archetype.title}
          </p>
        </div>

        {/* Core Bento Metrics */}
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <div className={cn("rounded-xl border p-2.5", theme.tileBg)}>
            <span className="font-mono text-[10px] text-zinc-400 uppercase">
              Contributions
            </span>
            <p
              className={cn(
                "mt-0.5 font-mono text-2xl font-extrabold leading-tight",
                theme.accentText
              )}
            >
              {formatNumber(data.totalContributions)}
            </p>
          </div>

          <div className={cn("rounded-xl border p-2.5", theme.tileBg)}>
            <span className="flex items-center gap-1 font-mono text-[10px] text-zinc-400 uppercase">
              <Flame className="h-3 w-3 text-amber-400" />
              Streak
            </span>
            <p
              className={cn(
                "mt-0.5 font-mono text-2xl font-extrabold leading-tight",
                theme.secondaryAccent
              )}
            >
              {data.longestStreak.days}d
            </p>
          </div>
        </div>

        {/* Top Languages + Top Repo */}
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <div className={cn("rounded-xl border p-2.5", theme.tileBg)}>
            <span className="font-mono text-[10px] text-zinc-400 uppercase">
              Top Stack
            </span>
            <div className="mt-1.5 space-y-1">
              {topLangs.length > 0 ? (
                topLangs.map((lang) => (
                  <div
                    key={lang.name}
                    className="flex items-center justify-between text-[11px]"
                  >
                    <span className="flex items-center gap-1.5 truncate text-zinc-200">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: lang.color }}
                      />
                      <span className="truncate">{lang.name}</span>
                    </span>
                    <span className="font-mono text-zinc-400">
                      {lang.percentage}%
                    </span>
                  </div>
                ))
              ) : (
                <span className="text-[11px] text-zinc-500">—</span>
              )}
            </div>
          </div>

          <div
            className={cn(
              "flex flex-col justify-between rounded-xl border p-2.5",
              theme.tileBg
            )}
          >
            <span className="font-mono text-[10px] text-zinc-400 uppercase">
              Top Repo
            </span>
            {topRepo ? (
              <div className="mt-1">
                <p
                  className={cn(
                    "truncate font-mono text-xs font-bold",
                    theme.primaryText
                  )}
                >
                  {topRepo.name}
                </p>
                <p className="mt-0.5 font-mono text-[10px] text-zinc-400">
                  {topRepo.commits} commits · ★ {formatShortNumber(topRepo.stars)}
                </p>
              </div>
            ) : (
              <span className="text-[11px] text-zinc-500">No public repo</span>
            )}
          </div>
        </div>

        {/* Mini Heatmap */}
        <div className={cn("mt-2.5 rounded-xl border p-2", theme.tileBg)}>
          <div className="flex gap-[1.5px]">
            {data.weeks.slice(0, 48).map((week, wIdx) => (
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
                      className={cn("aspect-square w-full rounded-[1px]", cls)}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Watermark */}
        <div className="mt-3 flex items-center justify-between font-mono text-[10px] text-zinc-500">
          <span className="flex items-center gap-1 font-semibold text-zinc-300">
            <Terminal className={cn("h-3 w-3", theme.accentText)} />
            gitwrap
          </span>
          <span>{data.activeDays} active days</span>
        </div>
      </div>

      {/* Action Bar */}
      <div className="mt-3 flex w-full max-w-[360px] flex-col gap-2">
        <button
          type="button"
          onClick={handleDownload}
          disabled={exporting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 shadow-lg transition-all hover:brightness-110 disabled:opacity-60"
        >
          {exporting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          <span>{exporting ? "Rendering PNG..." : "Download PNG"}</span>
        </button>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900/80 px-3 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-800"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Link</span>
              </>
            )}
          </button>

          <a
            href={xShareHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900/80 px-3 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-800"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Share X</span>
          </a>

          <a
            href={linkedInHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900/80 px-3 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-800"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>LinkedIn</span>
          </a>
        </div>
      </div>
    </div>
  );
}
