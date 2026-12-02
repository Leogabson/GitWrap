"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { GitwrapLogo } from "@/components/GitwrapLogo";

const STATUS_LINES = [
  "Counting your midnight commits...",
  "Measuring your TypeScript addiction...",
  "Calculating your longest streak...",
  "Scanning pull requests & code reviews...",
  "Analyzing your weekend shipping habits...",
  "Synthesizing your Developer Archetype...",
];

interface LoadingTerminalProps {
  username: string;
  year: number;
}

export function LoadingTerminal({ username, year }: LoadingTerminalProps) {
  const [lineIndex, setLineIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setLineIndex((prev) => (prev + 1) % STATUS_LINES.length);
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#09090B] px-6 text-zinc-50">
      {/* Ambient Mesh Glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500/15 blur-[120px]" />
        <div className="absolute left-1/3 top-1/3 h-[300px] w-[300px] rounded-full bg-cyan-500/10 blur-[100px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative w-full max-w-md rounded-2xl border border-zinc-800/80 bg-zinc-950/90 p-6 shadow-2xl backdrop-blur-xl"
      >
        <div className="mb-5 flex items-center justify-between border-b border-zinc-800/80 pb-3">
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
            <GitwrapLogo size={16} textClassName="text-xs text-zinc-200" />
            <span className="text-emerald-400">@{year}</span>
          </div>
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
          </div>
        </div>

        <div className="space-y-3 font-mono text-sm">
          <div className="flex items-center gap-2 text-zinc-400">
            <span className="text-emerald-400">$</span>
            <span>
              fetch --user <span className="text-zinc-100">@{username}</span> --year{" "}
              <span className="text-cyan-400">{year}</span>
            </span>
          </div>

          <div className="min-h-[2.75rem] overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={lineIndex}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28 }}
                className="flex items-center gap-2 text-emerald-400"
              >
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                <span>{STATUS_LINES[lineIndex]}</span>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Animated progress bar */}
        <div className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-zinc-900">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-cyan-400 to-violet-500"
            initial={{ x: "-100%" }}
            animate={{ x: "100%" }}
            transition={{
              repeat: Infinity,
              duration: 1.4,
              ease: "easeInOut",
            }}
          />
        </div>
      </motion.div>
    </div>
  );
}
