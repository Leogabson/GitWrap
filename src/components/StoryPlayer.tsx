"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Home,
  Pause,
  Play,
  SkipForward,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { HeatmapSlide } from "@/components/slides/HeatmapSlide";
import { LanguagesSlide } from "@/components/slides/LanguagesSlide";
import { OpenerSlide } from "@/components/slides/OpenerSlide";
import { PersonaSlide } from "@/components/slides/PersonaSlide";
import { StreaksSlide } from "@/components/slides/StreaksSlide";
import { SummaryCardSlide } from "@/components/slides/SummaryCardSlide";
import { TopReposSlide } from "@/components/slides/TopReposSlide";
import type { GitWrapData } from "@/lib/types";

const SLIDE_DURATION_MS = 7000;
const TOTAL_SLIDES = 7;

interface StoryPlayerProps {
  data: GitWrapData;
}

export function StoryPlayer({ data }: StoryPlayerProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0); // 0 to 100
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

  // Auto-advance timer (paused on last slide or when user pauses/holds)
  useEffect(() => {
    if (paused || isLastSlide) return;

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
  }, [paused, isLastSlide, goNext]);

  // Keyboard navigation: Left/Right arrows + Spacebar
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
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
  }, [goNext, goPrev]);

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
        return <OpenerSlide data={data} />;
      case 1:
        return <StreaksSlide data={data} />;
      case 2:
        return <HeatmapSlide data={data} />;
      case 3:
        return <LanguagesSlide data={data} />;
      case 4:
        return <TopReposSlide data={data} />;
      case 5:
        return <PersonaSlide data={data} />;
      default:
        return <SummaryCardSlide data={data} />;
    }
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center bg-[#09090B] p-0 sm:p-6">
      {/* Desktop ambient backdrop */}
      <div className="pointer-events-none fixed inset-0 hidden sm:block">
        <div className="absolute left-1/4 top-1/4 h-96 w-96 rounded-full bg-emerald-500/10 blur-[140px]" />
        <div className="absolute right-1/4 bottom-1/4 h-96 w-96 rounded-full bg-violet-500/10 blur-[140px]" />
      </div>

      {/* Desktop Left/Right Arrows */}
      <button
        type="button"
        onClick={goPrev}
        disabled={index === 0}
        aria-label="Previous slide"
        className="mr-4 hidden h-11 w-11 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900/80 text-zinc-300 transition hover:bg-zinc-800 disabled:opacity-25 sm:flex"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      {/* Story Frame (Full-viewport on mobile, sleek 9:16 card on desktop) */}
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onMouseDown={() => setPaused(true)}
        onMouseUp={() => setPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onClick={handleTapZone}
        className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-zinc-950 sm:h-[min(860px,92vh)] sm:max-w-[440px] sm:rounded-3xl sm:border sm:border-zinc-800/90 sm:shadow-2xl"
      >
        {/* Top Segmented Progress Bar + Controls */}
        <div
          className="relative z-20 flex flex-col gap-3 px-4 pt-4"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex gap-1.5">
            {Array.from({ length: TOTAL_SLIDES }).map((_, i) => {
              const fill =
                i < index ? 100 : i === index ? (isLastSlide ? 100 : progress) : 0;
              return (
                <button
                  key={i}
                  type="button"
                  aria-label={`Go to slide ${i + 1}`}
                  onClick={() => {
                    setIndex(i);
                    setProgress(0);
                  }}
                  className="h-1 flex-1 overflow-hidden rounded-full bg-zinc-800"
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-[width] duration-75"
                    style={{ width: `${fill}%` }}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <Link
                href="/"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900/80 text-zinc-400 transition hover:text-white"
                title="Back to Home"
              >
                <Home className="h-3.5 w-3.5" />
              </Link>
              <span className="font-mono text-zinc-400">
                @{data.user.login}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {!isLastSlide && (
                <>
                  <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    aria-label={paused ? "Play" : "Pause"}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900/80 text-zinc-300 transition hover:text-white"
                  >
                    {paused ? (
                      <Play className="h-3.5 w-3.5" />
                    ) : (
                      <Pause className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={skipToSummary}
                    className="inline-flex items-center gap-1 rounded-full border border-zinc-800 bg-zinc-900/80 px-2.5 py-1 font-mono text-[11px] text-zinc-300 transition hover:border-emerald-500/40 hover:text-emerald-300"
                  >
                    <span>Skip to Summary</span>
                    <SkipForward className="h-3 w-3" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Slide Content */}
        <div className="relative flex-1 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.28, ease: "easeOut" }}
              className="h-full w-full"
            >
              {renderSlide()}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Desktop Right Arrow */}
      <button
        type="button"
        onClick={goNext}
        disabled={isLastSlide}
        aria-label="Next slide"
        className="ml-4 hidden h-11 w-11 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900/80 text-zinc-300 transition hover:bg-zinc-800 disabled:opacity-25 sm:flex"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}
