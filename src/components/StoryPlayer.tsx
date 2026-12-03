"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  GitBranch,
  Home,
  Pause,
  Play,
  SkipForward,
  Terminal,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { CommandPalette } from "@/components/CommandPalette";
import { PreRevealQuiz } from "@/components/PreRevealQuiz";
import { HeatmapSlide } from "@/components/slides/HeatmapSlide";
import { LanguagesSlide } from "@/components/slides/LanguagesSlide";
import { OpenerSlide } from "@/components/slides/OpenerSlide";
import { PersonaSlide } from "@/components/slides/PersonaSlide";
import { StreaksSlide } from "@/components/slides/StreaksSlide";
import {
  type ArtifactMode,
  SummaryCardSlide,
} from "@/components/slides/SummaryCardSlide";
import { TopReposSlide } from "@/components/slides/TopReposSlide";
import type { GitWrapData, ToneMode } from "@/lib/types";
import { cn } from "@/lib/utils";

const SLIDE_DURATION_MS = 7000;
const TOTAL_SLIDES = 7;
const GUTTER_LINES = Array.from({ length: 18 }, (_, i) =>
  String(i + 1).padStart(2, "0")
);

interface StoryPlayerProps {
  data: GitWrapData;
}

export function StoryPlayer({ data }: StoryPlayerProps) {
  const router = useRouter();
  const [quizDone, setQuizDone] = useState(false);
  const [selfAwareUnlocked, setSelfAwareUnlocked] = useState(false);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [mode, setMode] = useState<ToneMode>("hype");
  const [artifactMode, setArtifactMode] = useState<ArtifactMode>("ide");
  const [cmdOpen, setCmdOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const isLastSlide = index === TOTAL_SLIDES - 1;

  const goNext = useCallback(() => {
    setIndex((prev) => {
      if (prev < TOTAL_SLIDES - 1) {
        setProgress(0);
        return prev + 1;
      }
      return prev;
    });
  }, []);

  const goPrev = useCallback(() => {
    setIndex((prev) => {
      if (prev > 0) {
        setProgress(0);
        return prev - 1;
      }
      setProgress(0);
      return prev;
    });
  }, []);

  const skipToSummary = useCallback(() => {
    setIndex(TOTAL_SLIDES - 1);
    setProgress(100);
    setPaused(true);
  }, []);

  useEffect(() => {
    if (!quizDone || paused || isLastSlide || cmdOpen) return;

    const tickMs = 50;
    const increment = (tickMs / SLIDE_DURATION_MS) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev + increment >= 100) {
          goNext();
          return 0;
        }
        return prev + increment;
      });
    }, tickMs);

    return () => clearInterval(timer);
  }, [quizDone, paused, isLastSlide, cmdOpen, goNext]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((o) => !o);
        return;
      }

      if (!isTyping && e.key === "/" && !cmdOpen) {
        e.preventDefault();
        setCmdOpen(true);
        return;
      }

      if (e.key === "Escape" && cmdOpen) {
        setCmdOpen(false);
        return;
      }

      if (isTyping || cmdOpen || !quizDone) return;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === " ") {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev, cmdOpen, quizDone]);

  const handleCommand = useCallback(
    (cmd: string) => {
      if (cmd === "hype" || cmd === "roast") {
        setMode(cmd);
        return;
      }
      if (cmd === "ide" || cmd === "neofetch" || cmd === "diff") {
        setArtifactMode(cmd);
        skipToSummary();
        return;
      }
      if (cmd.startsWith("compare:")) {
        const opp = cmd.slice("compare:".length);
        router.push(
          `/diff/${encodeURIComponent(data.user.login)}/${encodeURIComponent(opp)}?year=${data.year}`
        );
        return;
      }
      if (cmd === "copy link") {
        const url = `${window.location.origin}/wrap/${data.user.login}?year=${data.year}`;
        navigator.clipboard?.writeText(url).catch(() => {});
        return;
      }
      if (cmd === "star" || cmd === "github") {
        window.open(
          "https://github.com/Leogabson/GitWrap",
          "_blank",
          "noopener,noreferrer"
        );
        return;
      }
      if (cmd === "copy image" || cmd === "whatsapp" || cmd === "x") {
        skipToSummary();
      }
    },
    [data.user.login, data.year, router, skipToSummary]
  );

  if (!quizDone) {
    return (
      <PreRevealQuiz
        data={data}
        onComplete={(unlocked) => {
          setSelfAwareUnlocked(unlocked);
          setQuizDone(true);
        }}
      />
    );
  }

  const handleTapZone = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isLastSlide) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    if (x < rect.width * 0.32) {
      goPrev();
    } else {
      goNext();
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    setPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    setPaused(false);
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = endX - touchStartX.current;
    if (diff > 50) {
      goPrev();
    } else if (diff < -50) {
      goNext();
    }
    touchStartX.current = null;
  };

  const renderSlide = () => {
    switch (index) {
      case 0:
        return <OpenerSlide data={data} mode={mode} />;
      case 1:
        return <StreaksSlide data={data} mode={mode} />;
      case 2:
        return <HeatmapSlide data={data} mode={mode} />;
      case 3:
        return <LanguagesSlide data={data} mode={mode} />;
      case 4:
        return <TopReposSlide data={data} mode={mode} />;
      case 5:
        return <PersonaSlide data={data} mode={mode} />;
      default:
        return (
          <SummaryCardSlide
            data={data}
            mode={mode}
            artifactMode={artifactMode}
            onArtifactModeChange={setArtifactMode}
            selfAwareUnlocked={selfAwareUnlocked}
          />
        );
    }
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center bg-[#09090B] p-0 sm:p-6">
      <div className="bg-dot-matrix pointer-events-none fixed inset-0 opacity-70" />

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onCommand={handleCommand}
      />

      <button
        type="button"
        onClick={goPrev}
        disabled={index === 0}
        aria-label="Previous slide"
        className="relative z-10 mr-4 hidden h-10 w-10 items-center justify-center rounded-md border border-white/10 bg-zinc-950 text-zinc-300 transition hover:border-emerald-500/40 hover:text-white disabled:opacity-25 sm:flex"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onMouseDown={() => setPaused(true)}
        onMouseUp={() => setPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onClick={handleTapZone}
        className="relative z-10 flex h-[100dvh] w-full flex-col overflow-hidden bg-zinc-950 sm:h-[min(860px,92vh)] sm:max-w-[460px] sm:rounded-lg sm:border sm:border-white/10 sm:shadow-2xl"
      >
        <div
          className="relative z-20 flex flex-col border-b border-white/10 bg-zinc-900/70 px-3.5 pt-2.5 pb-2.5 backdrop-blur-md"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="mb-2.5 flex gap-1">
            {Array.from({ length: TOTAL_SLIDES }).map((_, i) => {
              const fill =
                i < index
                  ? 100
                  : i === index
                    ? isLastSlide
                      ? 100
                      : progress
                    : 0;
              return (
                <button
                  key={i}
                  type="button"
                  aria-label={`Go to slide ${i + 1}`}
                  onClick={() => {
                    setIndex(i);
                    setProgress(0);
                  }}
                  className="h-1 flex-1 overflow-hidden rounded-sm bg-zinc-800"
                >
                  <div
                    className={cn(
                      "h-full transition-[width] duration-75",
                      mode === "roast" ? "bg-amber-400" : "bg-emerald-400"
                    )}
                    style={{ width: `${fill}%` }}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
            <div className="flex min-w-0 items-center gap-2">
              <Link
                href="/"
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border border-white/10 bg-zinc-950 text-zinc-400 transition hover:text-white"
                title="Back to Home"
              >
                <Home className="h-3 w-3" />
              </Link>
              <span className="truncate text-cyan-400">
                <span className="text-slate-500">~/gitwrap/</span>
                {data.user.login}.{data.year}.ts
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCmdOpen(true)}
                title="Command Bar (/ or Ctrl+K)"
                className="inline-flex h-6 items-center gap-1 rounded border border-white/10 bg-zinc-950 px-1.5 text-[10px] text-slate-400 transition hover:border-cyan-400/40 hover:text-cyan-300"
              >
                <Terminal className="h-2.5 w-2.5" />
                <span className="hidden sm:inline">/</span>
              </button>

              <div
                role="group"
                aria-label="Tone mode"
                className="inline-flex rounded border border-white/10 bg-zinc-950 p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setMode("hype")}
                  className={cn(
                    "rounded-sm px-1.5 py-0.5 text-[10px] font-semibold transition-colors",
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
                    "rounded-sm px-1.5 py-0.5 text-[10px] font-semibold transition-colors",
                    mode === "roast"
                      ? "bg-amber-500/20 text-amber-400"
                      : "text-slate-500 hover:text-slate-300"
                  )}
                >
                  --roast
                </button>
              </div>

              {!isLastSlide && (
                <>
                  <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    aria-label={paused ? "Play" : "Pause"}
                    className="inline-flex h-6 w-6 items-center justify-center rounded border border-white/10 bg-zinc-950 text-zinc-300 transition hover:text-white"
                  >
                    {paused ? (
                      <Play className="h-3 w-3" />
                    ) : (
                      <Pause className="h-3 w-3" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={skipToSummary}
                    title="Skip to Summary"
                    className="inline-flex h-6 items-center gap-1 rounded border border-white/10 bg-zinc-950 px-2 text-[10px] text-zinc-300 transition hover:border-emerald-500/40 hover:text-emerald-300"
                  >
                    <span>skip</span>
                    <SkipForward className="h-2.5 w-2.5" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="relative flex flex-1 overflow-hidden bg-[#09090B]">
          {!isLastSlide && (
            <div
              aria-hidden="true"
              className="hidden w-8 shrink-0 select-none flex-col justify-between border-r border-white/5 bg-zinc-950/60 py-6 text-center font-mono text-[10px] text-slate-700 sm:flex"
            >
              {GUTTER_LINES.map((ln) => (
                <span key={ln}>{ln}</span>
              ))}
            </div>
          )}

          <div className="relative flex-1 overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={index}
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.24, ease: "easeOut" }}
                className="h-full w-full"
              >
                {renderSlide()}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-white/10 bg-zinc-900/80 px-3.5 py-1.5 font-mono text-[10px] text-slate-400">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "rounded-sm px-1.5 py-0.5 font-bold",
                paused
                  ? "bg-amber-500/20 text-amber-400"
                  : "bg-emerald-500/20 text-emerald-400"
              )}
            >
              {paused ? "PAUSED" : "NORMAL"}
            </span>
            <span className="flex items-center gap-1 text-cyan-400">
              <GitBranch className="h-2.5 w-2.5" />
              main
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-500">
            <span>Ctrl+K</span>
            <span>|</span>
            <span>{data.year}</span>
            <span>|</span>
            <span>
              {index + 1}/{TOTAL_SLIDES}
            </span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={goNext}
        disabled={isLastSlide}
        aria-label="Next slide"
        className="relative z-10 ml-4 hidden h-10 w-10 items-center justify-center rounded-md border border-white/10 bg-zinc-950 text-zinc-300 transition hover:border-emerald-500/40 hover:text-white disabled:opacity-25 sm:flex"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}
