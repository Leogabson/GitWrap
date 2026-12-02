"use client";

import { motion } from "framer-motion";
import { Code2 } from "lucide-react";
import type { GitWrapData } from "@/lib/types";

interface SlideProps {
  data: GitWrapData;
}

export function LanguagesSlide({ data }: SlideProps) {
  const hasLanguages = data.languages.length > 0;

  return (
    <div className="relative flex h-full w-full flex-col justify-center px-6 py-8">
      <div className="pointer-events-none absolute -left-10 top-1/3 h-56 w-56 rounded-full bg-violet-500/15 blur-[95px]" />

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <span className="font-mono text-xs tracking-widest text-violet-400 uppercase">
          Language DNA
        </span>
        <h2 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
          Your Top Stack
        </h2>
        <p className="mt-2 text-sm text-zinc-300">{data.languageOneLiner}</p>
      </motion.div>

      {!hasLanguages ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 text-center text-sm text-zinc-400">
          <Code2 className="mx-auto mb-3 h-8 w-8 text-zinc-500" />
          No public repository language data found for {data.year}.
        </div>
      ) : (
        <div className="space-y-4">
          {data.languages.map((lang, idx) => (
            <motion.div
              key={lang.name}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.12 + idx * 0.08 }}
              className="rounded-xl border border-zinc-800/80 bg-zinc-900/60 p-3.5 backdrop-blur-md"
            >
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-3 w-3 rounded-full shadow-sm"
                    style={{ backgroundColor: lang.color }}
                  />
                  <span className="font-semibold text-zinc-100">
                    {lang.name}
                  </span>
                </div>
                <span className="font-mono text-sm font-bold text-zinc-200">
                  {lang.percentage}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(4, lang.percentage)}%` }}
                  transition={{
                    duration: 0.7,
                    delay: 0.22 + idx * 0.08,
                    ease: "easeOut",
                  }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: lang.color }}
                />
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
