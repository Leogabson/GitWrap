"use client";

import { motion } from "framer-motion";
import { Flame, Zap } from "lucide-react";
import { SpringCounter } from "@/components/SpringCounter";
import type { GitWrapData, ToneMode } from "@/lib/types";
import { formatDateRange, formatSingleDate, getSlideComment } from "@/lib/utils";

interface SlideProps {
  data: GitWrapData;
  mode: ToneMode;
}

export function StreaksSlide({ data, mode }: SlideProps) {
  const streakRange =
    data.longestStreak.startDate && data.longestStreak.endDate
      ? formatDateRange(data.longestStreak.startDate, data.longestStreak.endDate)
      : "No active streak";

  const busiestDateLabel = data.busiestDay.date
    ? formatSingleDate(data.busiestDay.date)
    : "—";

  const comment = getSlideComment(data, mode, "streaks");

  return (
    <div className="relative flex h-full w-full flex-col justify-center px-5 py-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-4"
      >
        <span className="font-mono text-[11px] text-[#64748B]">
          {`// cadence_metrics.ts`}
        </span>
        <h2 className="mt-1 font-mono text-xl font-bold text-white sm:text-2xl">
          <span className="text-emerald-400">+{data.activeDays}</span> /{" "}
          {data.totalDaysInYear} active days{" "}
          <span className="text-cyan-400">({data.activeDaysPercentage}%)</span>
        </h2>
      </motion.div>

      {/* Top 2 Stat Cards */}
      <div className="grid grid-cols-2 gap-2.5">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-lg border border-white/10 bg-zinc-900/50 p-3.5"
        >
          <div className="flex items-center gap-1.5 font-mono text-[11px] text-cyan-400">
            <Flame className="h-3.5 w-3.5 text-emerald-400" />
            <span>longest_streak</span>
          </div>
          <div className="mt-1.5 font-mono text-3xl font-extrabold text-amber-400">
            <SpringCounter value={data.longestStreak.days} />
            <span className="ml-1 text-sm font-normal text-slate-400">d</span>
          </div>
          <p className="mt-1 font-mono text-[10px] text-emerald-400">
            {streakRange}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16 }}
          className="rounded-lg border border-white/10 bg-zinc-900/50 p-3.5"
        >
          <div className="flex items-center gap-1.5 font-mono text-[11px] text-cyan-400">
            <Zap className="h-3.5 w-3.5 text-amber-400" />
            <span>busiest_day</span>
          </div>
          <div className="mt-1.5 font-mono text-3xl font-extrabold text-amber-400">
            <SpringCounter value={data.busiestDay.count} />
          </div>
          <p className="mt-1 font-mono text-[10px] text-slate-400">
            {busiestDateLabel}
          </p>
        </motion.div>
      </div>

      {/* Month & Favorite Day */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.22 }}
        className="mt-2.5 grid grid-cols-2 gap-2.5 font-mono"
      >
        <div className="rounded-md border border-white/10 bg-zinc-900/40 px-3.5 py-2.5">
          <span className="text-[10px] text-slate-400">peak_month</span>
          <div className="mt-0.5 flex items-baseline justify-between">
            <span className="text-base font-bold text-cyan-400">
              {data.mostActiveMonth.month}
            </span>
            <span className="text-xs text-amber-400">
              {data.mostActiveMonth.count}
            </span>
          </div>
        </div>
        <div className="rounded-md border border-white/10 bg-zinc-900/40 px-3.5 py-2.5">
          <span className="text-[10px] text-slate-400">favorite_day</span>
          <div className="mt-0.5 flex items-baseline justify-between">
            <span className="text-base font-bold text-emerald-400">
              {data.favoriteWeekday.day}
            </span>
            <span className="text-xs text-amber-400">
              {data.favoriteWeekday.count}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Mon-Sun Mini Bar Chart */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.28 }}
        className="mt-3 rounded-lg border border-white/10 bg-zinc-900/40 p-3.5"
      >
        <div className="mb-2.5 flex items-center justify-between font-mono text-[11px] text-slate-400">
          <span>weekly_cadence[]</span>
          <span className="text-slate-500">Mon..Sun</span>
        </div>

        <div className="flex h-20 items-end justify-between gap-2">
          {data.weekdays.map((wd, idx) => {
            const isTop = wd.day === data.favoriteWeekday.day && wd.count > 0;
            return (
              <div
                key={wd.day}
                className="flex flex-1 flex-col items-center gap-1"
              >
                <div className="flex h-14 w-full items-end justify-center">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(8, wd.percentage)}%` }}
                    transition={{
                      duration: 0.5,
                      delay: 0.34 + idx * 0.04,
                      ease: "easeOut",
                    }}
                    className={
                      isTop
                        ? "w-full max-w-[24px] rounded-t-sm bg-emerald-400"
                        : "w-full max-w-[24px] rounded-t-sm bg-zinc-700"
                    }
                  />
                </div>
                <span
                  className={
                    isTop
                      ? "font-mono text-[10px] font-bold text-emerald-400"
                      : "font-mono text-[10px] text-slate-500"
                  }
                >
                  {wd.day}
                </span>
              </div>
            );
          })}
        </div>
      </motion.div>

      <motion.p
        key={`${mode}-streaks`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mt-3.5 font-mono text-xs leading-relaxed text-[#64748B]"
      >
        {comment}
      </motion.p>
    </div>
  );
}
