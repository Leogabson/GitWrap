"use client";

import { motion } from "framer-motion";
import { Calendar, Flame, Zap } from "lucide-react";
import { SpringCounter } from "@/components/SpringCounter";
import type { GitWrapData } from "@/lib/types";
import { formatDateRange, formatSingleDate } from "@/lib/utils";

interface SlideProps {
  data: GitWrapData;
}

export function StreaksSlide({ data }: SlideProps) {
  const streakRange =
    data.longestStreak.startDate && data.longestStreak.endDate
      ? formatDateRange(data.longestStreak.startDate, data.longestStreak.endDate)
      : "No active streak";

  const busiestDateLabel = data.busiestDay.date
    ? formatSingleDate(data.busiestDay.date)
    : "—";

  return (
    <div className="relative flex h-full w-full flex-col justify-center px-6 py-8">
      <div className="pointer-events-none absolute right-0 top-1/4 h-56 w-56 rounded-full bg-cyan-500/15 blur-[90px]" />

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <span className="font-mono text-xs tracking-widest text-cyan-400 uppercase">
          The Grind · Streaks & Rhythm
        </span>
        <h2 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
          You coded on{" "}
          <span className="text-emerald-400">{data.activeDays}</span> out of{" "}
          {data.totalDaysInYear} days
        </h2>
        <p className="mt-1 font-mono text-xs text-zinc-400">
          {data.activeDaysPercentage}% of {data.year} spent shipping code
        </p>
      </motion.div>

      {/* Top 2 Stat Cards */}
      <div className="grid grid-cols-2 gap-3">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 backdrop-blur-md"
        >
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-400">
            <Flame className="h-4 w-4 text-emerald-400" />
            <span>Longest Streak</span>
          </div>
          <div className="mt-2 font-mono text-3xl font-extrabold text-white sm:text-4xl">
            <SpringCounter value={data.longestStreak.days} />
            <span className="ml-1 text-base font-normal text-zinc-400">d</span>
          </div>
          <p className="mt-1.5 font-mono text-[11px] text-emerald-400/90">
            {streakRange}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 backdrop-blur-md"
        >
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-400">
            <Zap className="h-4 w-4 text-cyan-400" />
            <span>Busiest Day</span>
          </div>
          <div className="mt-2 font-mono text-3xl font-extrabold text-white sm:text-4xl">
            <SpringCounter value={data.busiestDay.count} />
          </div>
          <p className="mt-1.5 font-mono text-[11px] text-cyan-400/90">
            {busiestDateLabel}
          </p>
        </motion.div>
      </div>

      {/* Month & Favorite Day */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.28 }}
        className="mt-3 grid grid-cols-2 gap-3"
      >
        <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 px-4 py-3">
          <span className="text-[11px] text-zinc-400">Peak Month</span>
          <div className="mt-0.5 flex items-baseline justify-between">
            <span className="font-mono text-lg font-bold text-violet-300">
              {data.mostActiveMonth.month}
            </span>
            <span className="font-mono text-xs text-zinc-400">
              {data.mostActiveMonth.count} contribs
            </span>
          </div>
        </div>
        <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 px-4 py-3">
          <span className="text-[11px] text-zinc-400">Favorite Day</span>
          <div className="mt-0.5 flex items-baseline justify-between">
            <span className="font-mono text-lg font-bold text-emerald-300">
              {data.favoriteWeekday.day}
            </span>
            <span className="font-mono text-xs text-zinc-400">
              {data.favoriteWeekday.count} contribs
            </span>
          </div>
        </div>
      </motion.div>

      {/* Mon-Sun Mini Bar Chart */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.36 }}
        className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4"
      >
        <div className="mb-3 flex items-center justify-between text-xs text-zinc-400">
          <span className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-violet-400" />
            Weekly Cadence
          </span>
          <span className="font-mono text-[11px] text-zinc-500">
            Mon – Sun
          </span>
        </div>

        <div className="flex h-24 items-end justify-between gap-2">
          {data.weekdays.map((wd, idx) => {
            const isTop = wd.day === data.favoriteWeekday.day && wd.count > 0;
            return (
              <div
                key={wd.day}
                className="flex flex-1 flex-col items-center gap-1.5"
              >
                <div className="flex h-16 w-full items-end justify-center">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{
                      height: `${Math.max(8, wd.percentage)}%`,
                    }}
                    transition={{
                      duration: 0.55,
                      delay: 0.42 + idx * 0.05,
                      ease: "easeOut",
                    }}
                    className={
                      isTop
                        ? "w-full max-w-[26px] rounded-t-md bg-gradient-to-t from-emerald-500 to-cyan-400 shadow-[0_0_12px_rgba(16,185,129,0.45)]"
                        : "w-full max-w-[26px] rounded-t-md bg-zinc-700/80"
                    }
                  />
                </div>
                <span
                  className={
                    isTop
                      ? "font-mono text-[11px] font-bold text-emerald-400"
                      : "font-mono text-[11px] text-zinc-500"
                  }
                >
                  {wd.day}
                </span>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
