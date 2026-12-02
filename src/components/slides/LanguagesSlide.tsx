"use client";

import { motion } from "framer-motion";
import { Code2 } from "lucide-react";
import type { GitWrapData, ToneMode } from "@/lib/types";
import { getSlideComment } from "@/lib/utils";

interface SlideProps {
  data: GitWrapData;
  mode: ToneMode;
}

export function LanguagesSlide({ data, mode }: SlideProps) {
  const hasLanguages = data.languages.length > 0;
  const comment = getSlideComment(data, mode, "languages");

  return (
    <div className="relative flex h-full w-full flex-col justify-center px-5 py-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-4"
      >
        <span className="font-mono text-[11px] text-[#64748B]">
          {`// language_dna.json`}
        </span>
        <h2 className="mt-1 font-mono text-xl font-bold text-white sm:text-2xl">
          Stack Breakdown
        </h2>
      </motion.div>

      {!hasLanguages ? (
        <div className="rounded-lg border border-white/10 bg-zinc-900/50 p-6 text-center font-mono text-xs text-slate-400">
          <Code2 className="mx-auto mb-2.5 h-7 w-7 text-slate-500" />
          {`// 0 public language bytes logged in ${data.year}`}
        </div>
      ) : (
        <div className="space-y-2.5">
          {data.languages.map((lang, idx) => (
            <motion.div
              key={lang.name}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35, delay: 0.08 + idx * 0.07 }}
              className="rounded-md border border-white/10 bg-zinc-900/50 p-3"
            >
              <div className="mb-1.5 flex items-center justify-between font-mono text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-slate-500">0{idx + 1}</span>
                  <span
                    className="h-2.5 w-2.5 rounded-sm"
                    style={{ backgroundColor: lang.color }}
                  />
                  <span className="font-semibold text-cyan-300">
                    &quot;{lang.name}&quot;
                  </span>
                </div>
                <span className="font-bold text-amber-400">
                  {lang.percentage}%
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-sm bg-zinc-800">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(4, lang.percentage)}%` }}
                  transition={{
                    duration: 0.65,
                    delay: 0.16 + idx * 0.07,
                    ease: "easeOut",
                  }}
                  className="h-full rounded-sm"
                  style={{ backgroundColor: lang.color }}
                />
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <motion.p
        key={`${mode}-languages`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mt-4 font-mono text-xs leading-relaxed text-[#64748B]"
      >
        {comment}
      </motion.p>
    </div>
  );
}
