"use client";

import { motion } from "framer-motion";
import { ArrowRight, GitBranch, Sparkles, Terminal } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LoadingTerminal } from "@/components/LoadingTerminal";
import { parseGitHubInput, SUPPORTED_YEARS } from "@/lib/github";
import type { SupportedYear } from "@/lib/types";
import { cn } from "@/lib/utils";

const SAMPLE_PROFILES = ["torvalds", "shadcn", "leerob"] as const;

export default function HomePage() {
  const router = useRouter();
  const [input, setInput] = useState("");
  const [year, setYear] = useState<SupportedYear>(2026);
  const [error, setError] = useState<string | null>(null);
  const [loadingUser, setLoadingUser] = useState<string | null>(null);

  const launchWrap = (rawValue: string) => {
    const parsed = parseGitHubInput(rawValue);
    if (!parsed) {
      setError(
        "Enter a valid GitHub username or profile URL (e.g. torvalds, @shadcn, or github.com/leerob)."
      );
      return;
    }
    setError(null);
    setLoadingUser(parsed);
    router.push(`/wrap/${encodeURIComponent(parsed)}?year=${year}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    launchWrap(input);
  };

  if (loadingUser) {
    return <LoadingTerminal username={loadingUser} year={year} />;
  }

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#09090B] px-4 py-16">
      {/* Subtle radial grid & mesh glows */}
      <div className="bg-grid-subtle pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_80%)]" />
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[480px] w-[720px] -translate-x-1/2 rounded-full bg-emerald-500/12 blur-[140px]" />
      <div className="pointer-events-none absolute bottom-0 right-1/4 h-[360px] w-[360px] rounded-full bg-violet-500/12 blur-[140px]" />
      <div className="pointer-events-none absolute left-1/4 top-1/2 h-[300px] w-[300px] rounded-full bg-cyan-500/10 blur-[130px]" />

      <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center text-center">
        {/* Top pill */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mb-8 inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/70 px-4 py-1.5 text-xs font-medium text-zinc-300 backdrop-blur-md"
        >
          <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
          <span>No OAuth · No Sign-In · Public GitHub Profiles</span>
        </motion.div>

        {/* Brand mark */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.05 }}
          className="mb-4 flex items-center gap-2.5 font-mono text-sm tracking-wider text-emerald-400 uppercase"
        >
          <Terminal className="h-4 w-4" />
          <span>gitwrap</span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="bg-gradient-to-b from-white via-zinc-100 to-zinc-400 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-6xl md:text-7xl"
        >
          Your Year in Code,{" "}
          <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-violet-400 bg-clip-text text-transparent">
            Wrapped.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.18 }}
          className="mt-5 max-w-xl text-base text-zinc-400 sm:text-lg"
        >
          Paste any GitHub profile URL or username to unlock an animated
          story of your commits, streaks, language DNA, and shareable Bento
          card.
        </motion.p>

        {/* Input Form */}
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.25 }}
          className="mt-10 w-full"
        >
          <div className="flex flex-col gap-3 rounded-2xl border border-zinc-800/90 bg-zinc-950/85 p-2 shadow-2xl shadow-emerald-500/5 backdrop-blur-xl sm:flex-row sm:items-center">
            <div className="flex flex-1 items-center gap-3 px-3">
              <GitBranch className="h-5 w-5 shrink-0 text-zinc-500" />
              <input
                type="text"
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="github.com/torvalds or @shadcn"
                aria-label="GitHub profile URL or username"
                className="w-full bg-transparent py-2.5 font-mono text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none sm:text-base"
                autoFocus
              />
            </div>

            {/* Year selector pill */}
            <div className="flex items-center justify-between gap-2 px-2 sm:px-0">
              <div
                role="group"
                aria-label="Select year"
                className="inline-flex rounded-xl border border-zinc-800 bg-zinc-900 p-1"
              >
                {SUPPORTED_YEARS.map((y) => (
                  <button
                    key={y}
                    type="button"
                    onClick={() => setYear(y)}
                    className={cn(
                      "rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-all",
                      year === y
                        ? "bg-zinc-800 text-emerald-400 shadow-sm"
                        : "text-zinc-500 hover:text-zinc-300"
                    )}
                  >
                    {y}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-5 py-3 text-sm font-semibold text-zinc-950 shadow-lg shadow-emerald-500/20 transition-all hover:brightness-110 active:scale-[0.98] sm:flex-initial"
              >
                <span>Generate My Gitwrap</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {error && (
            <p className="mt-3 text-left font-mono text-xs text-rose-400">
              {error}
            </p>
          )}
        </motion.form>

        {/* Quick-try sample chips */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.35 }}
          className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs text-zinc-500"
        >
          <span>Try a sample:</span>
          {SAMPLE_PROFILES.map((handle) => (
            <button
              key={handle}
              type="button"
              onClick={() => launchWrap(handle)}
              className="rounded-full border border-zinc-800 bg-zinc-900/60 px-3 py-1 font-mono text-zinc-300 transition-colors hover:border-emerald-500/50 hover:bg-zinc-900 hover:text-emerald-300"
            >
              @{handle}
            </button>
          ))}
        </motion.div>
      </div>
    </main>
  );
}
