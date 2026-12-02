"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";
import type { GitWrapData, ToneMode } from "@/lib/types";
import { getSlideComment } from "@/lib/utils";

interface SlideProps {
  data: GitWrapData;
  mode: ToneMode;
}

function getHeatColor(count: number, maxCount: number): string {
  if (count === 0) return "bg-zinc-900 border-white/5";
  const ratio = count / Math.max(1, maxCount);
  if (ratio >= 0.75) return "bg-emerald-400 border-emerald-300/60";
  if (ratio >= 0.45) return "bg-emerald-500 border-emerald-400/40";
  if (ratio >= 0.2) return "bg-emerald-700 border-emerald-600/40";
  return "bg-emerald-950 border-emerald-800/60";
}

export function HeatmapSlide({ data, mode }: SlideProps) {
  const { maxCount, peakWeekIndex, peakWeekTotal, weekSums, maxWeekSum } =
    useMemo(() => {
      let max = 0;
      let bestWeekIdx = 0;
      let bestWeekSum = 0;
      const sums: number[] = [];

      data.weeks.slice(0, 53).forEach((week, idx) => {
        let weekSum = 0;
        for (const day of week.contributionDays) {
          if (day.contributionCount > max) max = day.contributionCount;
          weekSum += day.contributionCount;
        }
        sums.push(weekSum);
        if (weekSum > bestWeekSum) {
          bestWeekSum = weekSum;
          bestWeekIdx = idx;
        }
      });

      return {
        maxCount: max,
        peakWeekIndex: bestWeekIdx,
        peakWeekTotal: bestWeekSum,
        weekSums: sums,
        maxWeekSum: Math.max(1, bestWeekSum),
      };
    }, [data.weeks]);

  // Build SVG waveform points for the 52-week contribution signature
  const waveformPath = useMemo(() => {
    if (weekSums.length === 0) return "";
    const width = 360;
    const height = 54;
    const step = width / Math.max(1, weekSums.length - 1);
    const points = weekSums.map((sum, idx) => {
      const x = (idx * step).toFixed(1);
      const y = (height - 4 - (sum / maxWeekSum) * (height - 10)).toFixed(1);
      return `${x},${y}`;
    });
    return `M 0,${height} L ${points.join(" L ")} L ${width},${height} Z`;
  }, [weekSums, maxWeekSum]);

  const strokePath = useMemo(() => {
    if (weekSums.length === 0) return "";
    const width = 360;
    const height = 54;
    const step = width / Math.max(1, weekSums.length - 1);
    return weekSums
      .map((sum, idx) => {
        const x = (idx * step).toFixed(1);
        const y = (height - 4 - (sum / maxWeekSum) * (height - 10)).toFixed(1);
        return `${idx === 0 ? "M" : "L"} ${x},${y}`;
      })
      .join(" ");
  }, [weekSums, maxWeekSum]);

  const comment = getSlideComment(data, mode, "heatmap");

  return (
    <div className="relative flex h-full w-full flex-col justify-center px-5 py-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-4"
      >
        <span className="font-mono text-[11px] text-[#64748B]">
          {`// contribution_waveform.svg`}
        </span>
        <h2 className="mt-1 font-mono text-xl font-bold text-white sm:text-2xl">
          52-Week Activity Signature
        </h2>
        <p className="mt-1 font-mono text-xs text-slate-400">
          peak_week: <span className="text-amber-400">#{peakWeekIndex + 1}</span>{" "}
          (<span className="text-emerald-400">+{peakWeekTotal}</span> contribs)
        </p>
      </motion.div>

      {/* 52-Week Contribution Waveform */}
      <div className="mb-3 rounded-lg border border-white/10 bg-zinc-900/50 p-3">
        <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] text-slate-400">
          <span>oscilloscope::weekly_volume</span>
          <span className="text-cyan-400">
            trailing_streak: {data.currentStreak.days}d
          </span>
        </div>
        <svg
          viewBox="0 0 360 54"
          className="h-14 w-full overflow-visible"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="waveFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {waveformPath && <path d={waveformPath} fill="url(#waveFill)" />}
          {strokePath && (
            <motion.path
              d={strokePath}
              fill="none"
              stroke="#10B981"
              strokeWidth="1.75"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1, ease: "easeOut" }}
            />
          )}
        </svg>
      </div>

      {/* 52-Week Heatmap Grid */}
      <div className="rounded-lg border border-white/10 bg-zinc-900/50 p-3">
        <div className="flex gap-[2px] overflow-hidden">
          {data.weeks.slice(0, 53).map((week, wIdx) => {
            const isPeakWeek = wIdx === peakWeekIndex && peakWeekTotal > 0;
            return (
              <motion.div
                key={wIdx}
                initial={{ opacity: 0, scaleY: 0.4 }}
                animate={{ opacity: 1, scaleY: 1 }}
                transition={{
                  duration: 0.25,
                  delay: Math.min(0.75, wIdx * 0.012),
                }}
                className={`flex flex-1 flex-col gap-[2px] ${
                  isPeakWeek ? "ring-1 ring-cyan-400/80" : ""
                }`}
              >
                {week.contributionDays.map((day) => (
                  <div
                    key={day.date}
                    title={`${day.date}: ${day.contributionCount} contributions`}
                    className={`aspect-square w-full rounded-[1px] border ${getHeatColor(
                      day.contributionCount,
                      maxCount
                    )}`}
                  />
                ))}
              </motion.div>
            );
          })}
        </div>

        <div className="mt-2.5 flex items-center justify-between font-mono text-[10px] text-slate-500">
          <span>Jan</span>
          <div className="flex items-center gap-1">
            <span>0</span>
            <span className="h-2 w-2 rounded-[1px] bg-zinc-900 border border-white/10" />
            <span className="h-2 w-2 rounded-[1px] bg-emerald-950" />
            <span className="h-2 w-2 rounded-[1px] bg-emerald-700" />
            <span className="h-2 w-2 rounded-[1px] bg-emerald-500" />
            <span className="h-2 w-2 rounded-[1px] bg-emerald-400" />
            <span>max</span>
          </div>
          <span>Dec</span>
        </div>
      </div>

      <motion.p
        key={`${mode}-heatmap`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mt-3.5 font-mono text-xs leading-relaxed text-[#64748B]"
      >
        {comment}
      </motion.p>
    </div>
  );
}
