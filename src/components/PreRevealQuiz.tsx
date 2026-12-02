"use client";

import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Terminal, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import type { GitWrapData } from "@/lib/types";
import { cn } from "@/lib/utils";

interface PreRevealQuizProps {
  data: GitWrapData;
  onComplete: (selfAwareUnlocked: boolean) => void;
}

const DECOY_LANGUAGES = [
  "TypeScript",
  "Python",
  "Rust",
  "Go",
  "JavaScript",
  "C++",
  "Java",
];

function buildQuizQuestion(data: GitWrapData): {
  prompt: string;
  options: string[];
  answer: string;
} {
  if (data.languages.length >= 1) {
    const answer = data.languages[0].name;
    const pool = Array.from(
      new Set([
        ...data.languages.slice(1).map((l) => l.name),
        ...DECOY_LANGUAGES,
      ])
    ).filter((l) => l !== answer);

    const decoys = pool.slice(0, 3);
    // Deterministic placement based on login length
    const insertIdx = data.user.login.length % 4;
    const options = [...decoys];
    options.splice(insertIdx, 0, answer);

    return {
      prompt: `Which language took #1 in your ${data.year} repos?`,
      options,
      answer,
    };
  }

  const streak = data.longestStreak.days;
  const answer = `${streak} days`;
  const candidates = [
    Math.max(1, streak + 7),
    Math.max(2, streak + 14),
    streak > 5 ? streak - 4 : streak + 21,
  ].map((n) => `${n} days`);

  const insertIdx = data.user.login.length % 4;
  const options = [...candidates];
  options.splice(insertIdx, 0, answer);

  return {
    prompt: `What was your longest contribution streak in ${data.year}?`,
    options,
    answer,
  };
}

export function PreRevealQuiz({ data, onComplete }: PreRevealQuizProps) {
  const question = useMemo(() => buildQuizQuestion(data), [data]);
  const [selected, setSelected] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<"pass" | "fail" | null>(null);

  const handleSelect = (opt: string) => {
    if (outcome !== null) return;
    setSelected(opt);
    const isCorrect = opt === question.answer;
    setOutcome(isCorrect ? "pass" : "fail");

    setTimeout(
      () => {
        onComplete(isCorrect);
      },
      isCorrect ? 950 : 1150
    );
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center bg-[#09090B] px-4 py-10">
      <div className="bg-dot-matrix pointer-events-none fixed inset-0 opacity-70" />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md overflow-hidden rounded-lg border border-white/10 bg-zinc-950 font-mono shadow-2xl"
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-white/10 bg-zinc-900/70 px-4 py-2.5 text-xs">
          <span className="flex items-center gap-2 text-cyan-400">
            <Terminal className="h-3.5 w-3.5 text-emerald-400" />
            @{data.user.login}.{data.year}
          </span>
          <button
            type="button"
            onClick={() => onComplete(false)}
            className="inline-flex items-center gap-1 rounded border border-white/10 bg-zinc-950 px-2.5 py-1 text-[11px] text-slate-300 transition hover:border-emerald-400/40 hover:text-emerald-300"
          >
            <span>Skip</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        <div className="p-5">
          <p className="text-xs text-[#64748B]">
            {`// sanity_check: do you actually know your ${data.year} stats?`}
          </p>

          <h1 className="mt-3 text-base font-bold leading-snug text-white sm:text-lg">
            {question.prompt}
          </h1>

          <div className="mt-4 space-y-2">
            {question.options.map((opt, idx) => {
              const isSelected = selected === opt;
              const isAnswer = opt === question.answer;
              const showPass = outcome !== null && isAnswer;
              const showFail = outcome === "fail" && isSelected && !isAnswer;

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={outcome !== null}
                  onClick={() => handleSelect(opt)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-md border px-3.5 py-2.5 text-left text-xs transition",
                    showPass
                      ? "border-emerald-400 bg-emerald-500/15 text-emerald-300"
                      : showFail
                        ? "border-amber-400 bg-amber-500/15 text-amber-300"
                        : "border-white/10 bg-zinc-900/50 text-zinc-200 hover:border-cyan-400/50 hover:bg-zinc-900"
                  )}
                >
                  <span>
                    <span className="mr-2.5 text-slate-500">[{idx + 1}]</span>
                    {opt}
                  </span>
                  {showPass && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                  {showFail && <XCircle className="h-4 w-4 text-amber-400" />}
                </button>
              );
            })}
          </div>

          {/* Outcome Flash */}
          {outcome === "pass" && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300"
            >
              [PASS] +1 Self-Awareness · Unlocked SELF-AWARE stamp
            </motion.div>
          )}
          {outcome === "fail" && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-300"
            >
              [FAIL] Off-by-one error. Here is what actually happened...
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
