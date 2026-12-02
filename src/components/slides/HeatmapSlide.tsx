"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";
import type { GitWrapData } from "@/lib/types";

interface SlideProps {
  data: GitWrapData;
}

function getHeatColor(count: number, maxCount: number): string {
  if (count === 0) return "bg-zinc-900 border-zinc-800/60";
  const ratio = count / Math.max(1, maxCount);
  if (ratio >= 0.75) {
    return "bg-emerald-400 border-emerald-300/60 shadow-[0_0_8px_rgba(52,211,153,0.65)]";
  }
  if (ratio >= 0.45) {
    return "bg-emerald-500 border-emerald-400/40";
  }
  if (ratio >= 0.2) {
    return "bg-emerald-700 border-emerald-600/40";
  }
  return "bg-emerald-950 border-emerald-800/60";
}

export function HeatmapSlide({ data }: SlideProps) {
  const { maxCount, peakWeekIndex, peakWeekTotal } = useMemo(() => {
    let max = 0;
    let bestWeekIdx = 0;
    let bestWeekSum = 0;

    data.weeks.forEach((week, idx) => {
      let weekSum = 0;
      for (const day of week.contributionDays) {
        if (day.contributionCount > max) max = day.contributionCount;
        weekSum += day.contributionCount;
      }
      if (weekSum > bestWeekSum) {
        bestWeekSum = weekSum;
        bestWeekIdx = idx;
      }
    });

    return {
      maxCount: max,
      peakWeekIndex: bestWeekIdx,
      peakWeekTotal: bestWeekSum,
    };
  }, [data.weeks]);

  return (
    <div className="relative flex h-full w-full flex-col justify-center px-5 py-8 sm:px-6">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-60 w-60 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500/12 blur-[100px]" />

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <span className="font-mono text-xs tracking-widest text-emerald-400 uppercase">
          52-Week Matrix
        </span>
        <h2 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
          Your {data.year} Contribution Map
        </h2>
        <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
          Peak week hit{" "}
          <span className="font-mono font-semibold text-emerald-400">
            {peakWeekTotal} contributions
          </span>{" "}
          in week #{peakWeekIndex + 1}.
        </p>
      </motion.div>

      {/* Stylized Heatmap */}
      <div className="rounded-2xl border border-zinc-800/90 bg-zinc-950/85 p-3.5 shadow-xl backdrop-blur-md sm:p-4">
        <div className="flex gap-[2px] overflow-hidden sm:gap-[3px]">
          {data.weeks.slice(0, 53).map((week, wIdx) => {
            const isPeakWeek = wIdx === peakWeekIndex && peakWeekTotal > 0;
            return (
              <motion.div
                key={wIdx}
                initial={{ opacity: 0, scaleY: 0.4 }}
                animate={{ opacity: 1, scaleY: 1 }}
                transition={{
                  duration: 0.28,
                  delay: Math.min(0.9, wIdx * 0.015),
                }}
                className={`flex flex-1 flex-col gap-[2px] sm:gap-[3px] ${
                  isPeakWeek
                    ? "rounded-sm ring-1 ring-cyan-400/70 ring-offset-1 ring-offset-zinc-950"
                    : ""
                }`}
              >
                {week.contributionDays.map((day) => (
                  <div
                    key={day.date}
                    title={`${day.date}: ${day.contributionCount} contributions`}
                    className={`aspect-square w-full rounded-[2px] border ${getHeatColor(
                      day.contributionCount,
                      maxCount
                    )}`}
                  />
                ))}
              </motion.div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-4 flex items-center justify-between text-[11px] text-zinc-500">
          <span className="font-mono">Jan</span>
          <div className="flex items-center gap-1.5">
            <span>Less</span>
            <span className="h-2.5 w-2.5 rounded-[2px] bg-zinc-900 border border-zinc-800" />
            <span className="h-2.5 w-2.5 rounded-[2px] bg-emerald-950" />
            <span className="h-2.5 w-2.5 rounded-[2px] bg-emerald-700" />
            <span className="h-2.5 w-2.5 rounded-[2px] bg-emerald-500" />
            <span className="h-2.5 w-2.5 rounded-[2px] bg-emerald-400" />
            <span>More</span>
          </div>
          <span className="font-mono">Dec</span>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="mt-5 flex items-center justify-between rounded-xl border border-zinc-800/70 bg-zinc-900/50 px-4 py-3 text-xs text-zinc-300"
      >
        <span>Current trailing streak</span>
        <span className="font-mono font-bold text-cyan-400">
          {data.currentStreak.days} days
        </span>
      </motion.div>
    </div>
  );
}
